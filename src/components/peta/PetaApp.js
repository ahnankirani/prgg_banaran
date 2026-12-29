"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFullscreen } from "./useFullscreen";
import { PLACES } from "@/data/places";
import { LAYERS } from "@/data/layers";
import { DEFAULT_BASEMAP } from "@/data/basemaps";
import MapView from "./MapView";
import Legend from "./Legend";
import KependudukanPanel from "./KependudukanPanel";
import PertanianPanel from "./PertanianPanel";
import PadukuhanPanel from "./PadukuhanPanel";
import { cocokPadukuhan } from "@/data/padukuhan";
import StatistikModal from "@/components/statistik/StatistikModal";
import { KEPENDUDUKAN as STAT_SUBJECTS } from "@/data/kependudukan";
import KependudukanModal from "@/components/statistik/KependudukanModal";
import { PERTANIAN_SUBJECTS } from "@/data/pertanian";
import DetailPanel from "./DetailPanel";
import HomePanel from "./HomePanel";
import Rail from "./Rail";

// Tab statistik (bukan titik di peta): isinya panel data kependudukan.
const KEPENDUDUKAN = "Kependudukan";
// Tab Pertanian: lahan sawah & nonsawah ditampilkan sebagai lapisan peta (bukan titik), plus komoditas & statistik.
const PERTANIAN = "Pertanian";
// Tab Padukuhan: rekap jumlah titik per padukuhan; memilih satu padukuhan menyaring titik di peta.
const PADUKUHAN_TAB = "Padukuhan";
const LAHAN_LAYERS = ["sawah", "nonsawah"];
const NO_FOCUS = [];
// Urutan menu sidebar & rel ikon. marker = filter titik di peta (boleh banyak); special = membuka panel data.
const MENU = [
  { name: "Ekonomi Kreatif", kind: "marker" },
  { name: "Pariwisata", kind: "marker" },
  { name: "Fasilitas Umum", kind: "marker" },
  { name: PADUKUHAN_TAB, kind: "special" },
  { name: PERTANIAN, kind: "special" },
  { name: KEPENDUDUKAN, kind: "special" },
];
const PERTANIAN_DEFAULT_SELECTED = ["luas:sawah", "luas:nonsawah"];

export default function PetaApp() {
  const [cat, setCat] = useState(null);
  const [cats, setCats] = useState([]); // kategori marker yang dipilih (boleh lebih dari satu; kosong = semua)
  const [selectedId, setSelectedId] = useState(null);
  const [pdk, setPdk] = useState(null); // filter padukuhan: null = semua, atau label padukuhan / penanda "belum ditentukan"
  const [statId, setStatId] = useState(null); // topik statistik yang sedang dibuka (jendela besar)
  const [pertStatOpen, setPertStatOpen] = useState(false); // dashboard statistik luas lahan pertanian
  const [pertInit, setPertInit] = useState({ id: null, n: 0 }); // komoditas yang dibuka dari pencarian (n = pemicu remount)
  const [layerOn, setLayerOn] = useState({});
  const [available, setAvailable] = useState({});
  const mainRef = useRef(null);
  const { mode: fsMode, toggle: toggleFullscreen } = useFullscreen(mainRef, {
    blocked: Boolean(statId) || pertStatOpen,
  });
  const [basemap, setBasemap] = useState(DEFAULT_BASEMAP);
  const [labelsOn, setLabelsOn] = useState(true);
  const [hiddenFor, setHiddenFor] = useState(null); // kunci panel yang sedang disembunyikan
  const restoreRef = useRef(null);
  const focusRef = useRef(null);

  // Tautan dari beranda (/peta?stat=penduduk): buka panel Kependudukan + jendela statistik topik itu.
  useEffect(() => {
    const stat = new URLSearchParams(window.location.search).get("stat");
    if (!stat) return;
    window.history.replaceState(null, "", window.location.pathname);
    if (!STAT_SUBJECTS.some((s) => s.id === stat)) return;
    setCat(KEPENDUDUKAN);
    setStatId(stat);
  }, []);

  // Cek file GeoJSON mana yang sudah ada di /public/geojson/, lalu nyalakan yang defaultOn.
  useEffect(() => {
    let off = false;
    Promise.all(
      LAYERS.map((l) =>
        fetch(l.url, { method: "HEAD" })
          .then((r) => r.ok)
          .catch(() => false),
      ),
    ).then((found) => {
      if (off) return;
      const avail = {};
      const on = {};
      LAYERS.forEach((l, i) => {
        avail[l.id] = found[i];
        if (found[i] && l.defaultOn) on[l.id] = true;
      });
      setAvailable(avail);
      setLayerOn(on);
    });
    return () => {
      off = true;
    };
  }, []);

  const selected = useMemo(() => PLACES.find((p) => p.id === selectedId) ?? null, [selectedId]);
  const visible = useMemo(
    () =>
      PLACES.filter(
        (p) =>
          p.lat != null &&
          cat !== PERTANIAN &&
          (cats.length === 0 || cats.includes(p.cat)) &&
          cocokPadukuhan(p, pdk),
      ),
    [cat, cats, pdk],
  );

  // Panel samping yang sedang aktif & apakah disembunyikan (berganti kategori/titik otomatis menampilkannya lagi).
  const panelKey = selectedId ? "d:" + selectedId : cat ? "c:" + cat : "home";
  const panelHidden = hiddenFor === panelKey;

  // Lapisan lahan sawah/nonsawah menyala otomatis hanya saat tab Pertanian terbuka.
  const setLahan = useCallback((on) => setLayerOn((s) => ({ ...s, sawah: on, nonsawah: on })), []);

  // Kategori marker: multi-pilihan. Pertanian/Kependudukan membuka panelnya sendiri (tunggal) tanpa menghapus pilihan marker.
  const toggleMarkerCat = (name) => {
    setHiddenFor(null);
    setSelectedId(null);
    setCat(null);
    setLahan(false);
    setCats((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]));
  };
  const openSpecial = (name) => {
    setHiddenFor(null);
    setSelectedId(null);
    setCat(name);
    setLahan(name === PERTANIAN);
  };
  const closeCat = () => {
    setHiddenFor(null);
    setCat(null);
    setLahan(false);
  };
  const select = useCallback(
    (id) => {
      setCat(null);
      setLahan(false);
      setSelectedId(id);
    },
    [setLahan],
  );
  // Hasil pencarian: tempat -> detail di peta; Pertanian -> buka tab Pertanian; Kependudukan -> buka statistik topik itu.
  const selectItem = useCallback(
    (item) => {
      if (item.type === "place") {
        select(item.id);
        return;
      }
      setSelectedId(null);
      setCats([]);
      if (item.type === "pertanian") {
        setPertInit((p) => ({ id: item.id, n: p.n + 1 }));
        setCat(PERTANIAN);
        setLahan(true);
      } else {
        setCat(KEPENDUDUKAN);
        setLahan(false);
        setStatId(item.id);
      }
    },
    [select, setLahan],
  );
  // Sembunyikan (minimize) panel samping: hanya visual, kategori/pilihan tetap.
  const minimizePanel = () => {
    focusRef.current = "restore";
    setHiddenFor(panelKey);
  };
  const pickMenu = (m) => (m.kind === "marker" ? toggleMarkerCat(m.name) : openSpecial(m.name));
  const searchFromRail = () => {
    focusRef.current = "search";
    setSelectedId(null);
    setCat(null);
    setLahan(false);
    setHiddenFor(null);
  };
  const restorePanel = () => {
    focusRef.current = "panel";
    setHiddenFor(null);
  };
  useEffect(() => {
    const target = focusRef.current;
    focusRef.current = null;
    if (target === "restore") restoreRef.current?.focus();
    else if (target === "panel") mainRef.current?.querySelector("aside button")?.focus();
    else if (target === "search") mainRef.current?.querySelector("aside input")?.focus();
  }, [panelHidden]);
  const closeStat = useCallback(() => setStatId(null), []);
  const closePertStat = useCallback(() => setPertStatOpen(false), []);

  return (
    <main
      ref={mainRef}
      className={fsMode === "css" ? "fixed inset-0 z-[1500] flex h-dvh min-h-0 max-[820px]:flex-col" : "relative flex min-h-[520px] flex-1 max-[820px]:flex-col"}
    >
      <div className="relative min-h-0 min-w-0 flex-1 max-[820px]:min-h-[380px]">
      <MapView
        fullscreen={fsMode !== null}
        onToggleFullscreen={toggleFullscreen}
        places={visible}
        selected={selected}
        onSelect={select}
        layerOn={layerOn}
        basemap={basemap}
        labelsOn={labelsOn}
        focusIds={cat === PERTANIAN ? LAHAN_LAYERS : NO_FOCUS}
      />

      <Legend
        layerOn={layerOn}
        available={available}
        onToggle={(id) => setLayerOn((s) => ({ ...s, [id]: !s[id] }))}
        basemap={basemap}
        onBasemap={setBasemap}
        labelsOn={labelsOn}
        onLabels={setLabelsOn}
      />

      {panelHidden && (
        <Rail
          menu={MENU}
          selectedCats={cats}
          activeSpecial={cat}
          onPick={pickMenu}
          onSearch={searchFromRail}
          onExpand={restorePanel}
          expandRef={restoreRef}
        />
      )}
      </div>

      {/* Sidebar: tetap ter-mount saat disembunyikan agar state & scroll terjaga. */}
      <div hidden={panelHidden} className={panelHidden ? "hidden" : "relative w-80 flex-none max-[820px]:h-[45vh] max-[820px]:w-full"}>
        {!cat && !selected && (
          <HomePanel
            menu={MENU}
            selectedCats={cats}
            onPick={pickMenu}
            onClearCats={() => setCats([])}
            pdk={pdk}
            onClearPdk={() => setPdk(null)}
            onSelectItem={selectItem}
            onMinimize={minimizePanel}
          />
        )}
        {cat === PADUKUHAN_TAB && !selected && (
          <PadukuhanPanel pdk={pdk} onPick={setPdk} onClose={closeCat} onMinimize={minimizePanel} />
        )}
        {cat === KEPENDUDUKAN && !selected && <KependudukanPanel onClose={closeCat} onMinimize={minimizePanel} onOpen={setStatId} />}
        {cat === PERTANIAN && !selected && (
          <PertanianPanel
            key={pertInit.n}
            initialKomoditasId={pertInit.id}
            layerOn={layerOn}
            available={available}
            onToggleLayer={(id) => setLayerOn((s) => ({ ...s, [id]: !s[id] }))}
            onOpenStat={() => setPertStatOpen(true)}
            onClose={closeCat}
            onMinimize={minimizePanel}
          />
        )}
        {selected && (
          <DetailPanel
            key={selected.id}
            place={selected}
            onClose={() => {
              setHiddenFor(null);
              setSelectedId(null);
            }}
            onMinimize={minimizePanel}
          />
        )}
      </div>

      {statId && <KependudukanModal key={statId} initialId={statId} onClose={closeStat} />}
      {pertStatOpen && (
        <StatistikModal
          subjects={PERTANIAN_SUBJECTS}
          defaultSelected={PERTANIAN_DEFAULT_SELECTED}
          label="Statistik luas lahan pertanian"
          onClose={closePertStat}
        />
      )}
    </main>
  );
}
