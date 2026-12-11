"use client";

import CategoryIcon from "./icons";

// Rel ikon: tampilan sidebar saat dilipat. Ikon kategori bisa langsung dipakai tanpa membuka sidebar.
export default function Rail({ menu, selectedCats, activeSpecial, onPick, onSearch, onExpand, expandRef }) {
  const btn = (on) =>
    `grid size-11 flex-none cursor-pointer place-items-center rounded-full transition-colors ${
      on ? "bg-brand text-white" : "bg-card text-[#222] hover:bg-soft"
    }`;
  return (
    <nav
      aria-label="Menu peta"
      className="absolute top-4 right-4 z-[1000] flex flex-col items-center gap-2 rounded-[22px] bg-white p-2 shadow-peta"
    >
      <button ref={expandRef} type="button" onClick={onExpand} aria-label="Buka sidebar" title="Buka sidebar" className="grid size-8 cursor-pointer place-items-center rounded-full text-brand-dark hover:bg-brand-soft">
        <svg className="size-4 rotate-180 fill-none stroke-current stroke-2 max-[820px]:-rotate-90" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <button type="button" onClick={onSearch} aria-label="Cari" title="Cari" className={btn(false)}>
        <CategoryIcon name="Cari" />
      </button>
      {menu.map((m) => {
        const on = m.kind === "marker" ? selectedCats.includes(m.name) : activeSpecial === m.name;
        return (
          <button
            key={m.name}
            type="button"
            onClick={() => onPick(m)}
            aria-label={m.name}
            aria-pressed={on}
            title={m.name}
            className={btn(on)}
          >
            <CategoryIcon name={m.name} />
          </button>
        );
      })}
    </nav>
  );
}
