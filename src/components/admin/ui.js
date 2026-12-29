// Tombol dibuat besar, berikon, dan bertulisan jelas supaya mudah dipakai siapa saja.
const dasar =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-5 py-2 text-base font-bold disabled:cursor-not-allowed disabled:opacity-50";

export const kartu = "rounded-2xl border border-slate-200 bg-white p-5";
export const input =
  "mt-1 block min-h-12 w-full rounded-lg border-2 border-slate-300 bg-white px-3 py-2 text-base font-normal outline-brand";
export const btn = `${dasar} border-brand bg-white text-brand-dark hover:bg-brand-soft`;
export const btnUtama = `${dasar} border-brand bg-brand text-white hover:bg-brand-dark`;
export const btnHapus = `${dasar} border-red-600 bg-white text-red-700 hover:bg-red-50`;
export const btnKeluar = `${dasar} border-red-600 bg-red-600 text-white hover:bg-red-700`;
