import { randomUUID } from "node:crypto";
import { PADUKUHAN_LABELS } from "@/data/padukuhan";

// Memeriksa & merapikan data kiriman dashboard sebelum disimpan.
// Foto baru dikirim sebagai data URL JPEG; di sini dipisahkan menjadi file.

export class DataSalah extends Error {}

const cek = (syarat, pesan) => {
  if (!syarat) throw new DataSalah(pesan);
};
const teks = (v, nama, wajib = false) => {
  const s = String(v ?? "").trim();
  cek(!wajib || s, `${nama} wajib diisi.`);
  cek(s.length <= 3000, `${nama} terlalu panjang.`);
  return s;
};
const opsional = (v, nama) => teks(v, nama) || null;
const angka = (v, nama) => {
  const n = typeof v === "number" ? v : Number(String(v ?? "").trim().replace(",", "."));
  cek(String(v ?? "").trim() !== "" && Number.isFinite(n) && n >= 0, `${nama} harus berupa angka (0 atau lebih).`);
  return n;
};
const daftar = (v, nama) => {
  cek(Array.isArray(v) && v.length <= 1000, `${nama} tidak valid.`);
  return v;
};
const unik = (arr, nama) => cek(new Set(arr).size === arr.length, `${nama} tidak boleh ada yang sama.`);

function ambilFoto(v, foto, awalan) {
  if (!v) return null;
  const s = String(v);
  if (!s.startsWith("data:")) return s;
  const m = s.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/]+=*)$/);
  cek(m && m[1].startsWith("/9j/"), "Format foto tidak dikenali.");
  const nama = `${randomUUID()}.jpg`;
  foto.push({ nama, base64: m[1] });
  return awalan + nama;
}

function tempat(data, foto, { prefix }) {
  let nomor = Math.max(0, ...daftar(data, "Daftar tempat").map((p) => Number(String(p.id ?? "").split("-")[1]) || 0));
  const hasil = data.map((p) => {
    const nama = teks(p.nama, "Nama", true);
    const koordinat = (v, batas, label) => {
      if (v === null || v === undefined || String(v).trim() === "") return null;
      const n = Number(String(v).trim().replace(",", "."));
      cek(Number.isFinite(n) && Math.abs(n) <= batas, `${label} "${nama}" tidak valid.`);
      return n;
    };
    const lat = koordinat(p.lat, 90, "Latitude");
    const lng = koordinat(p.lng, 180, "Longitude");
    cek((lat === null) === (lng === null), `Latitude dan longitude "${nama}" harus diisi dua-duanya atau kosong.`);
    const sumber = opsional(p.sumber, "Sumber");
    cek(!sumber || /^https?:\/\//i.test(sumber), `Sumber "${nama}" harus diawali http:// atau https://.`);
    const padukuhan = opsional(p.padukuhan, "Padukuhan");
    cek(!padukuhan || PADUKUHAN_LABELS.includes(padukuhan), `Padukuhan "${nama}" tidak dikenal. Pilih dari daftar.`);
    // Spread menjaga kolom lain yang tidak ada di form (mis. status).
    return {
      ...p,
      id: p.id || `${prefix}-${String(++nomor).padStart(2, "0")}`,
      kategori: teks(p.kategori, `Kategori "${nama}"`, true),
      nama,
      alamat: teks(p.alamat, "Alamat"),
      padukuhan,
      lat,
      lng,
      deskripsi: teks(p.deskripsi, "Deskripsi"),
      kontak: opsional(p.kontak, "Kontak"),
      sumber,
      foto: ambilFoto(p.foto, foto, "/images/uploads/"),
      ...("jenis" in p && { jenis: opsional(p.jenis, "Jenis") }),
      ...("fasilitas" in p && { fasilitas: opsional(p.fasilitas, "Fasilitas") }),
    };
  });
  unik(hasil.map((p) => p.id), "ID tempat");
  return hasil;
}

function produk(data, foto) {
  const hasil = daftar(data, "Daftar produk").map((p) => ({
    kategori: teks(p.kategori, "Kategori produk", true),
    nama: teks(p.nama, "Nama produk", true),
    img: ambilFoto(p.img, foto, "uploads/"),
    deskripsi: teks(p.deskripsi, "Deskripsi"),
  }));
  unik(hasil.map((p) => p.nama), "Nama produk");
  return hasil;
}

// Topik kependudukan tetap (dipakai tautan di website); yang bisa diubah isi barisnya.
function potret(data, lama) {
  const tahun = angka(data.tahun, "Tahun");
  cek(Number.isInteger(tahun) && tahun >= 1900 && tahun <= 2200, "Tahun tidak valid.");
  return {
    tahun,
    sumber: teks(data.sumber, `Sumber data ${tahun}`, true),
    subjects: lama.subjects.map((asli) => {
      const s = daftar(data.subjects, "Topik").find((x) => x.id === asli.id);
      cek(s, `Topik "${asli.title}" hilang.`);
      if (asli.kind === "info") {
        const rows = daftar(s.rows, asli.title).map((r) => asli.columns.map((_, i) => teks(r[i], asli.title)));
        return { ...asli, rows };
      }
      const labels = daftar(s.labels, asli.title).map((l) => teks(l, `Nama baris di ${asli.title}`, true));
      cek(labels.length > 0, `${asli.title} minimal punya satu baris.`);
      unik(labels, `Nama baris di ${asli.title}`);
      const measures = asli.measures.map((m) => {
        const baru = s.measures?.find((x) => x.key === m.key);
        cek(baru?.values?.length === labels.length, `Data ${asli.title} tidak lengkap.`);
        return { ...m, values: baru.values.map((v, i) => angka(v, `${m.label} – ${labels[i]}`)) };
      });
      const catatan = opsional(s.catatan, "Catatan");
      const { catatan: _lama, ...sisa } = asli;
      return { ...sisa, ...(catatan && { catatan }), labels, measures };
    }),
  };
}

function kependudukan(data, _foto, _cfg, lama) {
  const tahunan = daftar(data.tahunan, "Daftar tahun");
  cek(tahunan.length > 0, "Minimal ada satu tahun.");
  // Susunan topik mengikuti tahun yang sama di data lama; tahun baru mengikuti tahun terakhir.
  const hasil = tahunan.map((t) => potret(t, lama.tahunan.find((x) => x.tahun === Number(t.tahun)) ?? lama.tahunan.at(-1)));
  unik(hasil.map((t) => t.tahun), "Tahun");
  return { tahunan: hasil.sort((x, y) => x.tahun - y.tahun) };
}

function pertanian(data) {
  const tahun = daftar(data.tahun, "Tahun").map((t) => angka(t, "Tahun"));
  cek(tahun.length > 0, "Minimal ada satu tahun.");
  cek(tahun.every((t, i) => i === 0 || t > tahun[i - 1]), "Tahun harus berurutan naik.");
  const nilai = (v, nama) => {
    cek(Array.isArray(v) && v.length === tahun.length, `Data ${nama} tidak lengkap.`);
    return v.map((x, i) => angka(x, `${nama} tahun ${tahun[i]}`));
  };
  const lahan = (rows, judul) =>
    daftar(rows, judul).map((r) => ({
      key: teks(r.key, judul, true),
      label: teks(r.label, judul, true),
      values: nilai(r.values, r.label),
    }));
  const komoditas = daftar(data.komoditas, "Komoditas").map((k) => {
    const nama = teks(k.nama, "Nama komoditas", true);
    return {
      id: teks(k.id, "ID komoditas", true),
      nama,
      lahan: k.lahan === "Sawah" ? "Sawah" : "Nonsawah",
      produksi: angka(k.produksi, `Produksi ${nama}`),
      musim: teks(k.musim, "Musim tanam"),
      deskripsi: teks(k.deskripsi, "Deskripsi"),
      values: nilai(k.values, nama),
    };
  });
  unik(komoditas.map((k) => k.id), "ID komoditas");
  unik(komoditas.map((k) => k.nama), "Nama komoditas");
  return {
    contoh: Boolean(data.contoh),
    tahun,
    sawah: lahan(data.sawah, "Lahan sawah"),
    nonsawah: lahan(data.nonsawah, "Lahan nonsawah"),
    komoditas,
  };
}

const PEMERIKSA = { tempat, produk, kependudukan, pertanian };

export function validasi(cfg, data, lama) {
  const foto = [];
  cek(data && typeof data === "object", "Data tidak valid.");
  return { data: PEMERIKSA[cfg.jenis](data, foto, cfg, lama), foto };
}
