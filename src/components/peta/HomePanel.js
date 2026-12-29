"use client";

import { useState } from "react";
import { PLACES, categoryColor } from "@/data/places";
import { KOMODITAS, LAHAN } from "@/data/pertanian";
import { KEPENDUDUKAN } from "@/data/kependudukan";
import { TANPA_PADUKUHAN, cocokPadukuhan } from "@/data/padukuhan";
import { panel, panelHead, searchIcon } from "./ui";
import MinimizeButton from "./MinimizeButton";
import CategoryIcon from "./icons";

// Item yang bisa dicari. type menentukan apa yang terjadi saat dipilih (ditangani PetaApp):
//   place        -> buka detail tempat di peta
//   pertanian    -> buka tab Pertanian (komoditas: langsung ke detail komoditasnya)
//   kependudukan -> buka jendela statistik pada topik itu
const ITEMS = [
  ...PLACES.map((p) => ({
    key: p.id,
    type: "place",
    id: p.id,
    nama: p.nama,
    cat: p.cat,
    sub: p.sub,
  })),
  ...LAHAN.map((l) => ({
    key: `lahan:${l.id}`,
    type: "pertanian",
    id: null,
    nama: l.name,
    cat: "Pertanian",
    sub: "Lahan",
  })),
  ...KOMODITAS.map((k) => ({
    key: `komoditas:${k.id}`,
    type: "pertanian",
    id: k.id,
    nama: k.nama,
    cat: "Pertanian",
    sub: "Komoditas",
  })),
  ...KEPENDUDUKAN.map((s) => ({
    key: `stat:${s.id}`,
    type: "kependudukan",
    id: s.id,
    nama: s.title,
    cat: "Kependudukan",
    sub: "Statistik",
  })),
];

// Panel awal: kotak pencarian + tombol pemilih kategori/marker.
export default function HomePanel({
  menu,
  selectedCats,
  onPick,
  onClearCats,
  pdk,
  onClearPdk,
  onSelectItem,
  onMinimize,
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const listed = PLACES.filter(
    (p) => p.lat != null && selectedCats.includes(p.cat) && cocokPadukuhan(p, pdk),
  );
  const rows = q
    ? ITEMS.filter((it) =>
        [it.nama, it.cat, it.sub].some((v) => v.toLowerCase().includes(q)),
      )
    : [];

  return (
    <aside className={panel}>
      <div className={panelHead}>
        <MinimizeButton onClick={onMinimize} />
        <h2 className="text-center font-serif text-xl font-bold text-brand-dark">
          Jelajahi Peta
        </h2>
      </div>

      <div className="flex h-11 items-center gap-3 rounded-full border-2 border-[#e5e5e5] bg-white px-4 focus-within:border-brand mb-4">
        <svg className={searchIcon} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari produk atau tempat..."
          aria-label="Cari produk atau tempat"
          className="min-w-0 flex-1 text-sm outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Hapus teks pencarian"
            className="cursor-pointer text-lg leading-none text-slate-400 hover:text-slate-600"
          >
            &times;
          </button>
        )}
      </div>

      {q ? (
        <div className="mt-3.5 flex flex-col gap-1.5" role="list">
          {rows.length ? (
            rows.map((it) => (
              <button
                key={it.key}
                type="button"
                role="listitem"
                onClick={() => onSelectItem(it)}
                className="cursor-pointer rounded-md bg-brand-soft px-3 py-2 text-left text-[13px] text-brand-dark hover:bg-soft"
              >
                <span className="block font-medium">{it.nama}</span>
                <span className="text-xs text-muted">
                  {it.cat} · {it.sub}
                </span>
              </button>
            ))
          ) : (
            <p className="p-3 text-center text-sm text-muted">
              Tidak ditemukan
            </p>
          )}
        </div>
      ) : (
        <>
          <div
            className="flex flex-col gap-2.5"
            role="group"
            aria-label="Menu peta"
          >
            {menu.map((m) => {
              const marker = m.kind === "marker";
              const on = marker && selectedCats.includes(m.name);
              return (
                <button
                  key={m.name}
                  type="button"
                  aria-pressed={marker ? on : undefined}
                  onClick={() => onPick(m)}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 text-left text-[15px] transition-colors ${
                    on
                      ? "border-brand-dark bg-brand font-semibold text-white"
                      : "border-[#d9d9d9] bg-white text-[#444] hover:bg-brand-soft"
                  }`}
                >
                  <CategoryIcon name={m.name} />
                  <span className="flex-1">{m.name}</span>
                  {!marker && (
                    <svg
                      className="size-4 fill-none stroke-current stroke-2 opacity-60"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        d="M9 5l7 7-7 7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
          {pdk && (
            <p className="mt-2.5 flex items-center justify-between gap-2 rounded-md bg-brand-soft px-3 py-1.5 text-xs text-brand-dark">
              <span>
                Peta disaring: padukuhan{" "}
                <strong>{pdk === TANPA_PADUKUHAN ? "belum ditentukan" : pdk}</strong>
              </span>
              <button
                type="button"
                onClick={onClearPdk}
                className="cursor-pointer font-semibold text-brand hover:underline"
              >
                Hapus
              </button>
            </p>
          )}
          {selectedCats.length > 0 && (
            <p className="mt-2.5 flex items-center justify-between text-xs text-muted">
              <span>Menampilkan {listed.length} tempat</span>
              <button
                type="button"
                onClick={onClearCats}
                className="cursor-pointer font-semibold text-brand hover:underline"
              >
                Tampilkan semua
              </button>
            </p>
          )}

          {listed.length > 0 && (
            <div className="mt-3 flex flex-col gap-1.5">
              {listed.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectItem({ type: "place", id: p.id })}
                  className="flex cursor-pointer items-center gap-2 rounded-lg bg-brand-soft px-3 py-2 text-left text-[13px] text-brand-dark hover:bg-soft"
                >
                  <span
                    className="size-2 flex-none rounded-full"
                    style={{ background: categoryColor(p.cat) }}
                    aria-hidden="true"
                  />
                  {p.nama}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </aside>
  );
}
