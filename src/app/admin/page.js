import { Suspense } from "react";
import Link from "next/link";
import { FiExternalLink, FiLogOut } from "react-icons/fi";
import { keluar } from "./actions";
import Editor from "@/components/admin/Editor";
import { btn, btnKeluar, btnUtama, kartu } from "@/components/admin/ui";
import { wajibLogin } from "@/lib/auth";
import { DATASETS } from "@/lib/datasets";
import { baca } from "@/lib/store";

export const metadata = { title: "Dashboard Admin", robots: { index: false, follow: false } };

async function Dashboard({ searchParams }) {
  await wajibLogin();
  const { data: pilihan } = await searchParams;
  const nama = Object.hasOwn(DATASETS, pilihan) ? pilihan : "ekraf";
  const cfg = DATASETS[nama];

  let isi = null;
  let galat = null;
  try {
    isi = await baca(cfg.file);
  } catch (e) {
    galat = e.message;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-brand-dark">Dashboard Admin</h1>
        <div className="flex items-center gap-3">
          <Link href="/" target="_blank" className={btn}>
            <FiExternalLink aria-hidden="true" />
            Lihat Website
          </Link>
          <form action={keluar}>
            <button type="submit" className={btnKeluar}>
              <FiLogOut aria-hidden="true" />
              Keluar
            </button>
          </form>
        </div>
      </header>

      <nav className="mb-5 flex flex-wrap gap-2" aria-label="Pilih data">
        {Object.entries(DATASETS).map(([k, d]) => (
          // <a> biasa: pindah menu memuat ulang, dan browser memperingatkan kalau ada perubahan belum disimpan.
          <a
            key={k}
            href={`/admin?data=${k}`}
            aria-current={k === nama ? "page" : undefined}
            className={k === nama ? btnUtama : btn}
          >
            {d.label}
          </a>
        ))}
      </nav>

      <ol className={`${kartu} mb-5 list-decimal pl-10 text-base`}>
        <li>Pilih data yang mau diubah di tombol atas.</li>
        <li>Ubah isinya.</li>
        <li>
          Tekan tombol <b>Simpan Perubahan</b> di bagian bawah.
        </li>
      </ol>

      {galat ? (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">
          Data tidak bisa dibaca: {galat}
        </p>
      ) : (
        <Editor key={nama} nama={nama} jenis={cfg.jenis} awal={isi.data} versiAwal={isi.versi} />
      )}
    </div>
  );
}

export default function AdminPage({ searchParams }) {
  return (
    <main className="min-h-screen bg-slate-100">
      <Suspense fallback={<p className="p-6 text-center text-slate-500">Memuat dashboard…</p>}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
