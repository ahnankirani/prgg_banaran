"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import { categoryColor } from "@/data/places";
import { LAYERS, NAME_PROPS } from "@/data/layers";
import { BASEMAPS, LABELS, DEFAULT_BASEMAP } from "@/data/basemaps";
import { SEBARAN } from "@/data/sebaran";
import { overlay } from "./ui";

const CENTER = [-7.96, 110.22];

// Kartu kecil berisi atribut bidang (mis. NIB & NOP). Dibuat dengan elemen DOM + textContent
// (bukan string HTML) agar isi GeoJSON tidak pernah dianggap sebagai HTML.
function kartuAtribut(layer, props) {
  const kartu = document.createElement("div");
  const judul = document.createElement("strong");
  judul.textContent = layer.name;
  kartu.append(judul);
  layer.atribut.forEach((nama) => {
    // Nama kolom di file bisa "NIB", "nib", dsb.
    const kolom = Object.keys(props).find((k) => k.toUpperCase() === nama);
    const nilai = kolom == null ? null : String(props[kolom] ?? "").trim();
    const baris = document.createElement("div");
    const label = document.createElement("b");
    label.textContent = `${nama}: `;
    baris.append(label, document.createTextNode(nilai || "-"));
    kartu.append(baris);
  });
  return kartu;
}

// Pin dibuat dengan inline style karena HTML-nya dirender oleh Leaflet, bukan React.
function pinIcon(L, color, active) {
  const style = [
    "width:22px;height:22px;border-radius:50% 50% 50% 0",
    `transform:rotate(-45deg)${active ? " scale(1.35)" : ""}`,
    "border:2px solid #fff",
    `background:${color}`,
    `box-shadow:${active ? "0 0 0 3px rgba(13,92,255,.5)," : ""}0 1px 4px rgba(0,0,0,.4)`,
  ].join(";");
  return L.divIcon({
    className: "",
    html: `<div style="${style}"></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 22],
  });
}

// Ikon klaster: cincin conic-gradient berwarna kategori anak-anaknya + angka jumlah (inline style, HTML dirender Leaflet).
function clusterIcon(L, cluster) {
  const counts = {};
  const children = cluster.getAllChildMarkers();
  children.forEach((m) => {
    const c = m.options.cat;
    counts[c] = (counts[c] || 0) + 1;
  });
  let acc = 0;
  const total = children.length || 1;
  const stops = Object.entries(counts).map(([cat, n]) => {
    const from = (acc / total) * 100;
    acc += n;
    return `${categoryColor(cat)} ${from}% ${(acc / total) * 100}%`;
  });
  const ring = `width:38px;height:38px;border-radius:50%;padding:4px;box-sizing:border-box;background:conic-gradient(${stops.join(",")});box-shadow:0 1px 5px rgba(0,0,0,.4)`;
  const inner = "width:100%;height:100%;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font:700 12px sans-serif;color:#0f2552";
  return L.divIcon({
    className: "",
    html: `<div style="${ring}"><div style="${inner}">${children.length}</div></div>`,
    iconSize: [38, 38],
  });
}

// Titik tengah (berbobot luas) cincin terluar poligon terbesar; dipakai sebagai letak gelembung padukuhan.
function titikTengah(geometry) {
  const polys = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  let best = null;
  polys.forEach((poly) => {
    const ring = poly[0];
    let a = 0, cx = 0, cy = 0;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
      a += f;
      cx += (ring[j][0] + ring[i][0]) * f;
      cy += (ring[j][1] + ring[i][1]) * f;
    }
    if (!a) return;
    if (!best || Math.abs(a) > best.luas) best = { luas: Math.abs(a), lng: cx / (3 * a), lat: cy / (3 * a) };
  });
  return best && [best.lat, best.lng];
}

const fmt = (n) => n.toLocaleString("id-ID");

// Gelembung sebaran penduduk: gaya sama dengan klaster (cincin + angka). Cincin = porsi laki-laki (biru) / perempuan (merah muda).
function gelembungIcon(L, s, terbesar) {
  const ukuran = Math.round(34 + 14 * Math.sqrt(s.total / terbesar));
  const pL = s.total ? (s.laki / s.total) * 100 : 50;
  const ring = `width:${ukuran}px;height:${ukuran}px;border-radius:50%;padding:4px;box-sizing:border-box;background:conic-gradient(#2a6fb0 0 ${pL}%,#e0709a ${pL}% 100%);box-shadow:0 1px 6px rgba(0,0,0,.45)`;
  const inner = "width:100%;height:100%;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;font:700 11px sans-serif;color:#0f2552";
  return L.divIcon({
    className: "",
    html: `<div style="${ring}"><div style="${inner}"><span style="font:600 8px sans-serif;color:#5b6b85">${s.no}</span>${fmt(s.total)}</div></div>`,
    iconSize: [ukuran, ukuran],
  });
}

// focusIds: id lapisan yang menjadi fokus; peta otomatis zoom ke area lapisan itu saat tampil.
// sebaran: tampilkan gelembung jumlah penduduk per padukuhan.
export default function MapView({ fullscreen = false, onToggleFullscreen, places, selected, onSelect, layerOn, basemap = DEFAULT_BASEMAP, labelsOn = true, focusIds = [], sebaran = false }) {
  const focusKey = focusIds.join(",");
  const elRef = useRef(null);
  const ctxRef = useRef(null); // { L, map, group, markers, layers }
  const onSelectRef = useRef(onSelect);
  const selectedIdRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    onSelectRef.current = onSelect;
    selectedIdRef.current = selected?.id ?? null;
  });

  // Inisialisasi peta (hanya di browser)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      window.L = L; // dibutuhkan plugin markercluster
      await import("leaflet.markercluster");
      if (cancelled || !elRef.current) return;
      const map = L.map(elRef.current, { zoomControl: false, center: CENTER, zoom: 14, maxZoom: 19 });
      map.createPane("labels");
      map.getPane("labels").style.zIndex = 450;
      map.getPane("labels").style.pointerEvents = "none";
      map.createPane("sebaran").style.zIndex = 640; // di bawah tooltip (650) agar tulisan tidak tertutup
      const group = L.markerClusterGroup({
        showCoverageOnHover: false,
        maxClusterRadius: 45,
        disableClusteringAtZoom: 17,
        spiderfyOnMaxZoom: true,
        iconCreateFunction: (cluster) => clusterIcon(L, cluster),
      });
      ctxRef.current = { L, map, group: group.addTo(map), markers: new Map(), layers: {} };
      setReady(true);
    })();
    return () => {
      cancelled = true;
      ctxRef.current?.map.remove();
      ctxRef.current = null;
    };
  }, []);

  // Marker mengikuti daftar tempat yang terlihat
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ready || !ctx) return;
    const { L, map, group, markers } = ctx;
    group.clearLayers();
    markers.clear();
    const arr = places.map((p) => {
      const color = categoryColor(p.cat);
      const marker = L.marker([p.lat, p.lng], { icon: pinIcon(L, color, false), title: p.nama, cat: p.cat });
      marker.bindTooltip(p.nama);
      marker.on("click", () => {
        // Klik marker yang sudah terpilih tidak mengubah state, jadi efek zoom tidak jalan: arahkan peta di sini.
        if (selectedIdRef.current === p.id) map.flyTo([p.lat, p.lng], Math.max(map.getZoom(), 17), { duration: 0.6 });
        onSelectRef.current(p.id);
      });
      markers.set(p.id, { marker, color });
      return marker;
    });
    group.addLayers(arr);
    if (places.length) {
      map.invalidateSize({ pan: false });
      map.fitBounds(L.latLngBounds(places.map((p) => [p.lat, p.lng])), { padding: [70, 70], maxZoom: 16 });
    }
  }, [ready, places]);

  // Sorot marker terpilih & arahkan peta ke sana
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ready || !ctx) return;
    const { L, map, markers } = ctx;
    markers.forEach(({ marker, color }, id) => marker.setIcon(pinIcon(L, color, id === selected?.id)));
    if (selected && selected.lat != null) {
      // Sidebar bisa muncul/hilang bersamaan dengan pemilihan: ukur ulang dulu agar tujuan tepat di tengah area peta.
      map.invalidateSize({ pan: false });
      map.flyTo([selected.lat, selected.lng], Math.max(map.getZoom(), 17), { duration: 0.6 });
    }
  }, [ready, selected]);

  // Lapisan Legenda (GeoJSON dari /public/geojson/), dimuat saat pertama kali dinyalakan
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ready || !ctx) return;
    ctx.want = ctx.want ?? {};
    LAYERS.forEach(async (layer, order) => {
      const wanted = Boolean(layerOn[layer.id]);
      ctx.want[layer.id] = wanted;
      if (!wanted) {
        if (ctx.layers[layer.id]) ctx.map.removeLayer(ctx.layers[layer.id]);
        return;
      }
      if (!ctx.layers[layer.id]) {
        try {
          const res = await fetch(layer.url);
          if (!res.ok) return;
          const data = await res.json();
          ctx.layers[layer.id] = ctx.L.geoJSON(data, {
            style: ctx.sat ? (layer.satStyle ?? layer.style) : layer.style,
            onEachFeature: (feature, lyr) => {
              const props = feature.properties ?? {};
              if (layer.atribut) {
                // Bidang dengan atribut (mis. NIB & NOP lahan sawah): tampil saat kursor di atasnya, dan menetap saat diklik.
                const tooltip = () => lyr.bindTooltip(kartuAtribut(layer, props), { sticky: true });
                tooltip();
                lyr.bindPopup(kartuAtribut(layer, props));
                // Selama popup terbuka, tooltip disingkirkan agar isinya tidak muncul dobel.
                lyr.on("popupopen", () => lyr.unbindTooltip());
                lyr.on("popupclose", tooltip);
                return;
              }
              const key = NAME_PROPS.find((k) => props[k]);
              if (key) lyr.bindTooltip(String(props[key]), { sticky: true });
            },
          });
        } catch {
          return;
        }
      }
      // Bisa jadi toggle sudah dimatikan / komponen sudah dilepas selama menunggu fetch.
      if (ctxRef.current !== ctx || !ctx.want[layer.id]) return;
      ctx.layers[layer.id].addTo(ctx.map);
      ctx.layers[layer.id].setZIndex?.(order);

      // Zoom ke gabungan lapisan fokus yang sedang tampil.
      const focus = focusKey ? focusKey.split(",") : [];
      if (focus.includes(layer.id)) {
        let bounds = null;
        focus.forEach((id) => {
          const lyr = ctx.layers[id];
          if (!lyr || !ctx.map.hasLayer(lyr)) return;
          const b = lyr.getBounds();
          bounds = bounds ? bounds.extend(b) : ctx.L.latLngBounds(b.getSouthWest(), b.getNorthEast());
        });
        if (bounds) ctx.map.fitBounds(bounds, { padding: [70, 70], maxZoom: 16 });
      }
    });
  }, [ready, layerOn, focusKey]);

  // Gelembung sebaran penduduk per padukuhan (letaknya diambil dari batas-padukuhan.geojson)
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ready || !ctx) return;
    if (!sebaran) {
      if (ctx.sebaran) ctx.map.removeLayer(ctx.sebaran);
      return;
    }
    let batal = false;
    (async () => {
      if (!ctx.sebaran) {
        try {
          const res = await fetch("/geojson/batas-padukuhan.geojson");
          if (!res.ok) return;
          const data = await res.json();
          const terbesar = Math.max(...SEBARAN.map((s) => s.total));
          const group = ctx.L.layerGroup();
          data.features.forEach((f) => {
            const s = SEBARAN.find((x) => x.urut === f.properties?.NO);
            const pos = s && titikTengah(f.geometry);
            if (!pos) return;
            const m = ctx.L.marker(pos, { icon: gelembungIcon(ctx.L, s, terbesar), pane: "sebaran", title: s.label });
            m.bindTooltip(`<b>Padukuhan ${s.label}</b><br>${fmt(s.total)} jiwa<br>Laki-laki ${fmt(s.laki)} · Perempuan ${fmt(s.perempuan)}`, { direction: "top", offset: [0, -Math.round(m.options.icon.options.iconSize[1] / 2)] });
            group.addLayer(m);
          });
          ctx.sebaran = group;
        } catch {
          return;
        }
      }
      if (batal || ctxRef.current !== ctx || !ctx.sebaran) return;
      ctx.sebaran.addTo(ctx.map);
      const titik = [];
      ctx.sebaran.eachLayer((m) => titik.push(m.getLatLng()));
      if (titik.length) {
        ctx.map.invalidateSize({ pan: false });
        ctx.map.fitBounds(ctx.L.latLngBounds(titik), { padding: [90, 90], maxZoom: 16 });
      }
    })();
    return () => {
      batal = true;
    };
  }, [ready, sebaran]);

  // Peta dasar (OSM / satelit) + label opsional di atas citra satelit
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ready || !ctx) return;
    const { L, map } = ctx;
    ctx.tiles = ctx.tiles ?? {};
    const def = BASEMAPS.find((b) => b.id === basemap) ?? BASEMAPS.find((b) => b.id === DEFAULT_BASEMAP);
    if (!def) return;

    if (!ctx.tiles[def.id]) ctx.tiles[def.id] = L.tileLayer(def.url, def.options);
    BASEMAPS.forEach((b) => {
      const t = ctx.tiles[b.id];
      if (t && b.id !== def.id && map.hasLayer(t)) map.removeLayer(t);
    });
    // Gaya batas/jalan/sungai berkontras tinggi saat citra satelit aktif.
    ctx.sat = Boolean(def.satellite);
    LAYERS.forEach((l) => ctx.layers[l.id]?.setStyle(ctx.sat ? (l.satStyle ?? l.style) : l.style));
    const base = ctx.tiles[def.id];
    if (!map.hasLayer(base)) base.addTo(map);
    base.bringToBack();

    if (!ctx.tiles.labels) ctx.tiles.labels = L.tileLayer(LABELS.url, LABELS.options);
    const labels = ctx.tiles.labels;
    const wantLabels = Boolean(def.satellite) && labelsOn;
    if (wantLabels && !map.hasLayer(labels)) labels.addTo(map);
    if (!wantLabels && map.hasLayer(labels)) map.removeLayer(labels);
  }, [ready, basemap, labelsOn]);

  // Ukuran kontainer berubah (layar penuh, rotasi, panel) -> Leaflet perlu menghitung ulang.
  useEffect(() => {
    const el = elRef.current;
    if (!ready || !el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => ctxRef.current?.map.invalidateSize({ pan: false }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ready]);

  const zoomBtn = "h-[30px] w-[34px] cursor-pointer text-xl text-[#0f2552] max-[820px]:hidden";

  return (
    <>
      <div ref={elRef} className="absolute inset-0 z-[1]" />
      <div
        className={`${overlay} right-4 bottom-4 flex flex-col overflow-hidden rounded-[10px] bg-white shadow-peta max-[820px]:top-4 max-[820px]:bottom-auto`}
      >
        <button type="button" aria-label="Perbesar" className={zoomBtn} onClick={() => ctxRef.current?.map.zoomIn()}>
          +
        </button>
        <button
          type="button"
          aria-label="Perkecil"
          className={`${zoomBtn} border-t border-[#e3e7ee]`}
          onClick={() => ctxRef.current?.map.zoomOut()}
        >
          &minus;
        </button>
        <button
          type="button"
          aria-label={fullscreen ? "Keluar layar penuh" : "Layar penuh"}
          aria-pressed={fullscreen}
          title={fullscreen ? "Keluar layar penuh" : "Layar penuh"}
          className="flex h-[30px] w-[34px] cursor-pointer items-center justify-center border-t border-[#e3e7ee] text-[#0f2552] max-[820px]:h-[36px] max-[820px]:border-t-0"
          onClick={onToggleFullscreen}
        >
          <svg
            className="h-4 w-4 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            {fullscreen ? (
              <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
            ) : (
              <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
            )}
          </svg>
        </button>
      </div>
    </>
  );
}
