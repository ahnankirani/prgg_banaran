"use server";

import { redirect } from "next/navigation";
import { authSiap, buatSesi, hapusSesi, passwordBenar, sudahLogin } from "@/lib/auth";
import { DATASETS } from "@/lib/datasets";
import { Bentrok, baca, simpan } from "@/lib/store";
import { DataSalah, validasi } from "@/lib/validasi";

export async function masuk(_state, formData) {
  if (!authSiap()) return { pesan: "ADMIN_PASSWORD / SESSION_SECRET belum diatur di server." };
  if (!passwordBenar(String(formData.get("password") ?? ""))) {
    await new Promise((r) => setTimeout(r, 1500)); // memperlambat tebak-tebakan password
    return { pesan: "Password salah." };
  }
  await buatSesi();
  redirect("/admin");
}

export async function keluar() {
  await hapusSesi();
  redirect("/login");
}

export async function simpanData(nama, versi, json) {
  if (!(await sudahLogin())) return { ok: false, pesan: "Sesi habis. Silakan login lagi di tab baru, lalu Simpan ulang." };
  const cfg = Object.hasOwn(DATASETS, nama) ? DATASETS[nama] : null;
  if (!cfg) return { ok: false, pesan: "Data tidak dikenal." };
  try {
    const lama = await baca(cfg.file);
    const { data, foto } = validasi(cfg, JSON.parse(json), lama.data);
    const versiBaru = await simpan(cfg.file, data, versi, foto);
    return { ok: true, data, versi: versiBaru };
  } catch (e) {
    if (e instanceof DataSalah || e instanceof Bentrok) return { ok: false, pesan: e.message };
    console.error(e);
    return { ok: false, pesan: `Gagal menyimpan. ${e.message}` };
  }
}
