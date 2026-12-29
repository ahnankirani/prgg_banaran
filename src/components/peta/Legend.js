"use client";

import { useState } from "react";
import { LAYERS } from "@/data/layers";
import { BASEMAPS } from "@/data/basemaps";
import { overlay } from "./ui";

export default function Legend({
  layerOn,
  available,
  onToggle,
  basemap,
  onBasemap,
  labelsOn,
  onLabels,
}) {
  const isSatellite = Boolean(
    BASEMAPS.find((b) => b.id === basemap)?.satellite,
  );
  const [open, setOpen] = useState(false);

  return (
    <div
      className={`${overlay} bottom-4 left-4 overflow-hidden rounded-[14px] bg-white shadow-peta max-[820px]:top-4 max-[820px]:bottom-auto`}
    >
      <button
        type="button"
        className="block w-full cursor-pointer px-[18px] py-2 text-left text-lg text-[#0f2552]"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        Legenda
      </button>

      {open && (
        <div className="max-h-[60vh] w-[250px] overflow-y-auto px-[18px] pb-3.5">
          <div className="mb-2 border-b border-[#e3e7ee] pb-2.5">
            <div className="mb-1.5 text-[11px] font-semibold text-[#0f2552]">
              Peta Dasar
            </div>
            <div
              role="radiogroup"
              aria-label="Peta Dasar"
              className="flex overflow-hidden rounded-lg border border-[#cfd3da]"
            >
              {BASEMAPS.map((b) => {
                const checked = b.id === basemap;
                return (
                  <button
                    key={b.id}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    onClick={() => onBasemap(b.id)}
                    className={`flex-1 cursor-pointer px-2 py-1.5 text-xs ${
                      checked
                        ? "bg-brand text-white"
                        : "bg-white text-[#0f2552] hover:bg-[#f1f3f7]"
                    }`}
                  >
                    {b.name}
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex h-[26px] items-center gap-3 text-xs">
              <span className={`flex-1 ${isSatellite ? "" : "opacity-45"}`}>
                Label
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={labelsOn}
                aria-label="Label"
                disabled={!isSatellite}
                onClick={() => onLabels(!labelsOn)}
                className={`relative h-3.5 w-[26px] flex-none cursor-pointer rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-45 after:absolute after:top-px after:size-2.5 after:rounded-full after:bg-white after:shadow-[0_0_2px_rgba(0,0,0,.35)] after:transition-all ${
                  labelsOn
                    ? "border-brand bg-brand after:left-[13px]"
                    : "border-[#cfd3da] bg-[#e1e3e8] after:left-px"
                }`}
              />
            </div>
          </div>
          {LAYERS.map((l) => {
            const hasData = Boolean(available[l.id]);
            const on = Boolean(layerOn[l.id]);
            return (
              <div
                key={l.id}
                className="flex h-[30px] items-center gap-3 text-xs"
              >
                <span
                  className="h-3 w-[34px] flex-none border-2"
                  style={{
                    borderColor: l.color,
                    borderStyle: l.dashed ? "dashed" : "solid",
                  }}
                />
                <span className="flex-1">
                  {l.name}
                  {!hasData && (
                    <div className="text-[10px] text-[#888]">
                      belum ada data
                    </div>
                  )}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-label={l.name}
                  disabled={!hasData}
                  onClick={() => onToggle(l.id)}
                  className={`relative h-3.5 w-[26px] flex-none cursor-pointer rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-45 after:absolute after:top-px after:size-2.5 after:rounded-full after:bg-white after:shadow-[0_0_2px_rgba(0,0,0,.35)] after:transition-all ${
                    on
                      ? "border-brand bg-brand after:left-[13px]"
                      : "border-[#cfd3da] bg-[#e1e3e8] after:left-px"
                  }`}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
