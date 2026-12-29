// Data pertanian ada di pertanian.json (diubah lewat dashboard /admin).
// Total sawah, nonsawah, dan keseluruhan dihitung dari rinciannya.
import data from "./pertanian.json";
import { YEARS } from "./statistik";

export const PERTANIAN_DUMMY = data.contoh;
export { YEARS };

const sum = (rows) => YEARS.map((_, i) => rows.reduce((s, r) => s + r.values[i], 0));
const sawah = sum(data.sawah);
const nonsawah = sum(data.nonsawah);
const total = YEARS.map((_, i) => sawah[i] + nonsawah[i]);
const hektar = (rows) => rows.map(({ key, label, values }) => ({ key, label, unit: "ha", values }));

// Format sama dengan SUBJECTS di statistik.js, sehingga dipakai oleh jendela statistik yang sama
// ("Dashboard Statistik Luas Lahan Pertanian").
export const PERTANIAN_SUBJECTS = [
  {
    id: "luas",
    title: "Luas Lahan Pertanian",
    series: [
      { key: "sawah", label: "Lahan Sawah", unit: "ha", values: sawah },
      { key: "nonsawah", label: "Lahan Nonsawah", unit: "ha", values: nonsawah },
      { key: "total", label: "Total Lahan Pertanian", unit: "ha", values: total },
    ],
  },
  { id: "sawah", title: "Rincian Lahan Sawah", series: hektar(data.sawah) },
  { id: "nonsawah", title: "Rincian Lahan Nonsawah", series: hektar(data.nonsawah) },
  {
    id: "komoditas",
    title: "Luas Tanam Komoditas",
    series: hektar(data.komoditas.map((k) => ({ key: k.id, label: k.nama, values: k.values }))),
  },
];

const last = (arr) => arr[arr.length - 1];

// Ringkasan lahan tahun terbaru untuk panel peta (warna sama dengan lapisan peta).
export const LAHAN = [
  { id: "sawah", name: "Lahan Sawah", luas: last(sawah), color: "#4caf50" },
  { id: "nonsawah", name: "Lahan Nonsawah", luas: last(nonsawah), color: "#f0b44c" },
];

// "Informasi Komoditas". luas = luas tanam tahun terbaru (ha), produksi dalam ton.
export const KOMODITAS = data.komoditas.map(({ values, ...k }) => ({ ...k, luas: last(values) }));
