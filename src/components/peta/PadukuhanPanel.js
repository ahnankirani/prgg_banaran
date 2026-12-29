"use client";

import { useMemo } from "react";
import { CATEGORIES, PLACES } from "@/data/places";
import { PADUKUHAN, TANPA_PADUKUHAN, cocokPadukuhan } from "@/data/padukuhan";
import { SEBARAN_JUMLAH, SEBARAN_TAHUN } from "@/data/sebaran";
import { closeBtn, panel, panelHead } from "./ui";
import MinimizeButton from "./MinimizeButton";
import CategoryIcon from "./icons";

const TITIK = PLACES.filter((p) => p.lat != null);

// Sebaran potensi (titik di peta) per padukuhan. Klik satu baris untuk menampilkan hanya titik padukuhan itu.
export default function PadukuhanPanel({
  pdk,
  onPick,
  sebaran,
  onSebaran,
  onClose,
  onMinimize,
}) {
  const baris = useMemo(() => {
    const kunci = [
      ...PADUKUHAN.map((p) => ({ key: p.label, label: p.label })),
      { key: TANPA_PADUKUHAN, label: "Belum ditentukan" },
    ];
    return kunci.map((k) => {
      const perKategori = CATEGORIES.map((c) => ({
        ...c,
        n: TITIK.filter((p) => p.cat === c.name && cocokPadukuhan(p, k.key))
          .length,
      }));
      return {
        ...k,
        perKategori,
        total: perKategori.reduce((s, c) => s + c.n, 0),
      };
    });
  }, []);
  // Skala batang mengikuti padukuhan terbanyak; baris "Belum ditentukan" (biasanya jauh lebih besar) dipotong di 100%.
  const terbesar = Math.max(
    1,
    ...baris.filter((b) => b.key !== TANPA_PADUKUHAN).map((b) => b.total),
  );
  const bertanda = baris
    .filter((b) => b.key !== TANPA_PADUKUHAN)
    .reduce((s, b) => s + b.total, 0);

  return (
    <aside className={panel}>
      <div className={panelHead}>
        <MinimizeButton onClick={onMinimize} />
        <h2 className="flex items-center gap-2.5 text-center font-serif text-xl font-bold text-brand-dark">
          <span className="grid size-7 flex-none place-items-center rounded-[7px] bg-brand text-white">
            <CategoryIcon name="Padukuhan" className="size-4" />
          </span>
          Padukuhan
        </h2>
        <button
          type="button"
          className={closeBtn}
          onClick={onClose}
          aria-label="Tutup"
        >
          &times;
        </button>
      </div>

      <div className="mb-4 rounded-lg bg-white px-3 py-2.5 shadow-[0_1px_5px_rgba(0,0,0,.18)]">
        <label className="flex cursor-pointer items-start gap-2.5 text-[13px] font-medium">
          <input
            type="checkbox"
            className="mt-0.5 size-4 cursor-pointer accent-brand"
            checked={sebaran}
            onChange={(e) => onSebaran(e.target.checked)}
          />
          <span>
            Sebaran penduduk per padukuhan
            <span className="block text-xs font-normal text-[#555]"></span>
          </span>
        </label>
        {sebaran && (
          <ul
            className="mt-2 flex gap-x-4 text-xs text-[#444]"
            aria-label="Keterangan cincin"
          >
            <li className="flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-full bg-[#2a6fb0]"
                aria-hidden="true"
              />
              Laki-laki
            </li>
            <li className="flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-full bg-[#e0709a]"
                aria-hidden="true"
              />
              Perempuan
            </li>
          </ul>
        )}
      </div>

      <p className="mb-3 text-[13px] leading-snug text-[#444]">
        Jumlah potensi (titik di peta) di tiap padukuhan. Klik satu padukuhan
        untuk menampilkan titiknya saja.
      </p>

      <ul
        className="mb-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#444]"
        aria-label="Keterangan warna"
      >
        {CATEGORIES.map((c) => (
          <li key={c.name} className="flex items-center gap-1.5">
            <span
              className="size-2.5 rounded-full"
              style={{ background: c.color }}
              aria-hidden="true"
            />
            {c.name}
          </li>
        ))}
      </ul>

      <div
        className="flex flex-col gap-1.5"
        role="group"
        aria-label="Padukuhan"
      >
        {baris.map((b) => {
          const on = pdk === b.key;
          return (
            <button
              key={b.key}
              type="button"
              disabled={b.total === 0}
              aria-pressed={on}
              onClick={() => onPick(on ? null : b.key)}
              title={b.perKategori.map((c) => `${c.name} ${c.n}`).join(" · ")}
              className={`cursor-pointer rounded-lg border-2 px-3 py-2 text-left transition-colors disabled:cursor-default disabled:opacity-45 ${
                on
                  ? "border-brand-dark bg-brand-soft"
                  : "border-transparent bg-white shadow-[0_1px_5px_rgba(0,0,0,.18)] hover:bg-soft"
              }`}
            >
              <span className="flex items-baseline justify-between gap-2 text-[13px]">
                <span
                  className={on ? "font-bold text-brand-dark" : "font-medium"}
                >
                  {b.label}
                </span>
                <span className="font-bold tabular-nums">{b.total}</span>
              </span>
              <span
                className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-[#eef1f6]"
                aria-hidden="true"
              >
                <span
                  className="flex h-full"
                  style={{
                    width: `${Math.min(100, (b.total / terbesar) * 100)}%`,
                  }}
                >
                  {b.perKategori.map((c) =>
                    c.n ? (
                      <span
                        key={c.name}
                        className="h-full"
                        style={{ flex: c.n, background: c.color }}
                      />
                    ) : null,
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {pdk && (
        <button
          type="button"
          onClick={() => onPick(null)}
          className="mt-3 w-full cursor-pointer rounded-md bg-brand p-[9px] text-sm font-bold text-white hover:bg-brand-dark"
        >
          Tampilkan semua padukuhan
        </button>
      )}
    </aside>
  );
}
