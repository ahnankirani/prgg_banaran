// Konstanta bersama untuk jendela statistik deret waktu (dipakai data Pertanian).
// Tahun dan penanda data contoh diatur di pertanian.json (lewat dashboard /admin).
import pertanian from "./pertanian.json";

export const STATISTIK_DUMMY = pertanian.contoh;

export const YEARS = pertanian.tahun;

// ID khusus untuk tampilan "Statistik" yang menampilkan semua topik sekaligus.
export const ALL_ID = "semua";

// Warna seri diambil berurutan dari palet ini.
export const SERIES_COLORS = ["#2B5A8E", "#6366f1", "#f59e0b", "#0ea5e9", "#ec4899", "#10b981", "#ef4444"];
