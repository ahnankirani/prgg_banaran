"use client";

import { minBtn } from "./ui";

// Tombol sembunyikan panel: chevron ke kanan (desktop) atau ke bawah (bottom sheet di mobile).
export default function MinimizeButton({ onClick }) {
  return (
    <button type="button" className={minBtn} onClick={onClick} aria-label="Sembunyikan panel">
      <svg className="size-4 fill-none stroke-current stroke-2 max-[820px]:rotate-90" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
