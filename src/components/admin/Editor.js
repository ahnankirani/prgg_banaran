"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { FiSave } from "react-icons/fi";
import { simpanData } from "@/app/admin/actions";
import KependudukanForm from "./KependudukanForm";
import PertanianForm from "./PertanianForm";
import ProdukForm from "./ProdukForm";
import TempatForm from "./TempatForm";
import { btnUtama, kartu } from "./ui";

const FORM = { tempat: TempatForm, produk: ProdukForm, kependudukan: KependudukanForm, pertanian: PertanianForm };
const BATAS_KIRIM = 3_500_000; // di bawah batas request hosting

export default function Editor({ nama, jenis, awal, versiAwal }) {
  const [data, setData] = useState(awal);
  const [versi, setVersi] = useState(versiAwal);
  const [berubah, setBerubah] = useState(false);
  const [galat, setGalat] = useState("");
  const [pratinjau, setPratinjau] = useState({}); // path foto baru -> data URL, sampai deploy selesai
  const [pending, start] = useTransition();
  const dialog = useRef(null);
  const Form = FORM[jenis];

  useEffect(() => {
    if (!berubah) return;
    const tahan = (e) => e.preventDefault();
    window.addEventListener("beforeunload", tahan);
    return () => window.removeEventListener("beforeunload", tahan);
  }, [berubah]);

  const ubah = (baru) => {
    setData(baru);
    setBerubah(true);
    setGalat("");
  };

  const simpan = () => {
    const json = JSON.stringify(data);
    if (json.length > BATAS_KIRIM) return setGalat("Foto yang diunggah sekaligus terlalu banyak. Simpan bertahap.");
    start(async () => {
      let hasil;
      try {
        hasil = await simpanData(nama, versi, json);
      } catch {
        hasil = { ok: false, pesan: "Gagal menghubungi server. Cek koneksi lalu coba lagi." };
      }
      if (!hasil.ok) return setGalat(hasil.pesan);
      // Ingat foto baru supaya pratinjaunya tetap tampil walau belum ter-deploy.
      if (Array.isArray(data)) {
        const baru = {};
        data.forEach((item, i) => {
          for (const k of ["foto", "img"]) if (item[k]?.startsWith("data:")) baru[hasil.data[i][k]] = item[k];
        });
        setPratinjau((p) => ({ ...p, ...baru }));
      }
      setData(hasil.data);
      setVersi(hasil.versi);
      setBerubah(false);
      dialog.current.showModal();
    });
  };

  return (
    <>
      <fieldset disabled={pending} className="min-w-0">
        <Form data={data} onChange={ubah} pratinjau={pratinjau} />
      </fieldset>

      <div className={`${kartu} sticky bottom-3 z-10 mt-5 flex flex-wrap items-center justify-between gap-3 shadow-lg`}>
        <p role="status" className={`text-base font-semibold ${galat ? "text-red-600" : "text-slate-600"}`}>
          {galat || (berubah ? "Ada perubahan. Tekan tombol Simpan Perubahan." : "Belum ada perubahan.")}
        </p>
        <button type="button" className={btnUtama} disabled={!berubah || pending} onClick={simpan}>
          <FiSave aria-hidden="true" />
          {pending ? "Menyimpan…" : "Simpan Perubahan"}
        </button>
      </div>

      <dialog ref={dialog} className="m-auto max-w-sm rounded-2xl p-6 text-center backdrop:bg-black/50">
        <h2 className="text-lg font-bold text-brand-dark">Perubahan tersimpan</h2>
        <p className="mt-2 text-sm">Tunggu beberapa menit hingga data di website berubah.</p>
        <form method="dialog">
          <button type="submit" className={`${btnUtama} mt-4`}>
            Mengerti
          </button>
        </form>
      </dialog>
    </>
  );
}
