import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

// Login satu password admin (env ADMIN_PASSWORD). Sesi = cookie bertanda tangan HMAC, tanpa database.
const COOKIE = "admin_session";
const UMUR = 60 * 60 * 8; // detik

export function authSiap() {
  return (process.env.ADMIN_PASSWORD?.length ?? 0) >= 8 && (process.env.SESSION_SECRET?.length ?? 0) >= 32;
}

const hash = (s) => createHash("sha256").update(s).digest();
// Password ikut jadi kunci: ganti password = semua sesi lama hangus.
const tanda = (exp) =>
  createHmac("sha256", `${process.env.SESSION_SECRET}:${process.env.ADMIN_PASSWORD}`).update(exp).digest("hex");

export function passwordBenar(input) {
  return authSiap() && timingSafeEqual(hash(input), hash(process.env.ADMIN_PASSWORD));
}

export async function buatSesi() {
  const exp = String(Date.now() + UMUR * 1000);
  (await cookies()).set(COOKIE, `${exp}.${tanda(exp)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: UMUR,
  });
}

export async function hapusSesi() {
  (await cookies()).delete(COOKIE);
}

export async function sudahLogin() {
  await connection(); // cek kedaluwarsa pakai jam, jadi harus per request
  const nilai = (await cookies()).get(COOKIE)?.value; // dibaca dulu agar halaman tidak di-prerender
  if (!nilai || !authSiap()) return false;
  const [exp, mac] = nilai.split(".");
  if (!exp || !mac || !(Number(exp) > Date.now())) return false;
  return timingSafeEqual(hash(mac), hash(tanda(exp)));
}

export async function wajibLogin() {
  if (!(await sudahLogin())) redirect("/login");
}
