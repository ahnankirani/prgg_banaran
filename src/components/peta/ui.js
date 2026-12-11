// Kelas Tailwind yang dipakai bersama oleh komponen peta.

export const overlay = "absolute z-[1000]";

// Sidebar: mengisi pembungkusnya (lebar tetap, setinggi peta) dan isinya bisa di-scroll sendiri,
// sehingga daftar yang panjang tidak membuat peta ikut memanjang. Di layar kecil pindah ke bawah peta.
export const panel =
  "absolute inset-0 z-[1100] overflow-y-auto border-l border-[#e3e7ee] bg-white p-5 " +
  "max-[820px]:border-t max-[820px]:border-l-0";

export const panelHead = "relative mb-3 flex min-h-[30px] items-center justify-center px-8";

export const closeBtn =
  "absolute top-1/2 right-0 size-7 -translate-y-1/2 cursor-pointer text-[22px] leading-none text-[#222]";

export const minBtn =
  "absolute top-1/2 left-0 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-[#222] hover:bg-soft";

export const chip = (on) =>
  `cursor-pointer whitespace-nowrap rounded-full px-5 py-1.5 text-sm font-medium text-[#111] shadow-peta ${
    on ? "bg-soft" : "bg-white"
  }`;

export const searchIcon = "size-[18px] flex-none fill-none stroke-[#222] stroke-2";
