"use client";

import { LAYERS } from "@/data/layers";
import { closeBtn, panel, panelHead } from "./ui";
import MinimizeButton from "./MinimizeButton";

const sawah = LAYERS.find((l) => l.id === "sawah");

// Panel "Pertanian": peta lahan sawah. Tiap bidang punya dua atribut, NIB dan NOP,
// yang tampil saat bidang diarahkan kursor atau diklik di peta.
export default function PertanianPanel({ layerOn, onToggleLayer, available, onClose, onMinimize }) {
  const on = Boolean(layerOn[sawah.id]);
  const hasData = available[sawah.id] !== false;

  return (
    <aside className={panel}>
      <div className={panelHead}>
        <MinimizeButton onClick={onMinimize} />
        <h2 className="flex items-center gap-2.5 text-center font-serif text-xl font-bold text-brand-dark">
          <span className="grid size-7 flex-none place-items-center rounded-[7px] bg-brand">
            <svg className="size-4 fill-none stroke-white stroke-2" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 22V9M12 9c0-3 2-5 5-5 0 3-2 5-5 5zM12 13c0-3-2-5-5-5 0 3 2 5 5 5zM12 17c0-3 2-5 5-5 0 3-2 5-5 5z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          Pertanian
        </h2>
        <button type="button" className={closeBtn} onClick={onClose} aria-label="Tutup">
          &times;
        </button>
      </div>

      <h3 className="mb-2 text-xs font-bold tracking-wide text-slate-500 uppercase">Peta Lahan Sawah</h3>
      <label
        className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm shadow-[0_1px_5px_rgba(0,0,0,.22)] ${
          hasData ? "cursor-pointer bg-white hover:bg-soft" : "cursor-not-allowed bg-slate-50 opacity-60"
        }`}
      >
        <input
          type="checkbox"
          checked={on}
          disabled={!hasData}
          onChange={() => onToggleLayer(sawah.id)}
          className="size-4 cursor-pointer accent-[#2B5A8E]"
        />
        <i className="size-3.5 flex-none rounded-[3px] border" style={{ background: sawah.color, borderColor: sawah.color }} />
        <span className="flex-1 font-medium">{sawah.name}</span>
      </label>

      <p className="mt-3 text-[13px] leading-snug text-[#444]">
        {hasData
          ? "Klik atau arahkan kursor ke salah satu bidang sawah di peta untuk melihat NIB dan NOP-nya."
          : "Data lahan sawah belum tersedia."}
      </p>

      <dl className="mt-3 grid gap-2 rounded-lg bg-card p-3.5 text-xs">
        <div>
          <dt className="font-bold">NIB</dt>
          <dd className="text-[#333]">Nomor Identifikasi Bidang tanah.</dd>
        </div>
        <div>
          <dt className="font-bold">NOP</dt>
          <dd className="text-[#333]">Nomor Objek Pajak (PBB) bidang tersebut.</dd>
        </div>
      </dl>

      {sawah.contoh && (
        <p className="mt-3 text-center text-[11px] text-[#888] italic">Peta contoh (dummy), belum data resmi.</p>
      )}
    </aside>
  );
}
