// Jumlah penduduk per padukuhan (tahun terbaru) untuk gelembung sebaran di peta.
// Urutan baris di tabel "Penduduk per Padukuhan" = nomor padukuhan 1..13 (sama dengan kolom NO di batas-padukuhan.geojson).
import { KEPENDUDUKAN, KEPENDUDUKAN_TAHUN } from "./kependudukan";
import { PADUKUHAN } from "./padukuhan";

export const SEBARAN_TAHUN = KEPENDUDUKAN_TAHUN;

const tabel = KEPENDUDUKAN.find((s) => s.id === "penduduk");
const ukuran = (key) => tabel?.measures?.find((m) => m.key === key)?.values ?? [];

export const SEBARAN = PADUKUHAN.map((p, i) => ({
  urut: i + 1, // 1..13, cocok dengan kolom NO di batas-padukuhan.geojson
  no: p.no, // angka romawi
  label: p.label,
  total: ukuran("total")[i] ?? null,
  laki: ukuran("laki")[i] ?? null,
  perempuan: ukuran("perempuan")[i] ?? null,
})).filter((s) => s.total != null);

export const SEBARAN_JUMLAH = SEBARAN.reduce((n, s) => n + s.total, 0);
