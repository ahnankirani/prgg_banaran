// Data kependudukan ada di kependudukan.json (diubah lewat dashboard /admin).
// Satu potret per tahun, urut naik. kind: "bar" = grafik batang + tabel, "info" = tabel saja.
import data from "./kependudukan.json";

export const KEPENDUDUKAN_TAHUNAN = data.tahunan;

// Ringkasan di beranda & panel peta memakai tahun terbaru.
const terbaru = data.tahunan[data.tahunan.length - 1];
export const KEPENDUDUKAN_TAHUN = terbaru.tahun;
export const KEPENDUDUKAN_SUMBER = terbaru.sumber;
export const KEPENDUDUKAN = terbaru.subjects;
