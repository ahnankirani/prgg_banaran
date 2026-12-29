"use client";

import { useState } from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { Field, Foto } from "./fields";
import { PADUKUHAN } from "@/data/padukuhan";
import { btn, btnHapus, input, kartu } from "./ui";

export default function TempatForm({ data, onChange, pratinjau }) {
  const [pilih, setPilih] = useState(null); // indeks yang sedang diedit
  const [cari, setCari] = useState("");
  const item = data[pilih];
  const kategori = [...new Set(data.map((p) => p.kategori).filter(Boolean))];
  const set = (k) => (v) => onChange(data.map((p, i) => (i === pilih ? { ...p, [k]: v } : p)));

  const tambah = () => {
    setCari("");
    setPilih(data.length);
    onChange([...data, { id: null, kategori: kategori[0] ?? "", nama: "", alamat: "", padukuhan: "", lat: "", lng: "", deskripsi: "" }]);
  };
  const hapus = () => {
    if (!window.confirm(`Hapus "${item?.nama || "tempat baru"}"?`)) return;
    onChange(data.filter((_, i) => i !== pilih));
    setPilih(null);
  };

  return (
    <div className="grid gap-4 md:grid-cols-[300px_1fr]">
      <div className={`${kartu} h-fit`}>
        <button type="button" className={`${btn} w-full`} onClick={tambah}>
          <FiPlus aria-hidden="true" />
          Tambah Tempat Baru
        </button>
        <input
          type="search"
          className={input}
          placeholder="Ketik nama untuk mencari…"
          aria-label="Cari nama"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
        />
        <ul className="mt-2 max-h-[60vh] overflow-auto">
          {data.map((p, i) =>
            p.nama.toLowerCase().includes(cari.toLowerCase()) ? (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => setPilih(i)}
                  aria-current={i === pilih}
                  className={`mb-2 w-full cursor-pointer rounded-xl border-2 px-3 py-3 text-left text-base ${
                    i === pilih ? "border-brand bg-brand-soft font-bold text-brand-dark" : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {p.nama || "(tempat baru)"}
                  <span className="block text-sm text-slate-500">{p.kategori.replace(/_/g, " ")}</span>
                </button>
              </li>
            ) : null
          )}
        </ul>
      </div>

      {item ? (
        <div className={`${kartu} grid h-fit gap-4 sm:grid-cols-2`}>
          <Field label="Nama" value={item.nama} onChange={set("nama")} className="sm:col-span-2" />
          <Field label="Kategori" value={item.kategori} onChange={set("kategori")} list="kategori" />
          <datalist id="kategori">
            {kategori.map((k) => (
              <option key={k} value={k} />
            ))}
          </datalist>
          {"jenis" in item && <Field label="Jenis" value={item.jenis} onChange={set("jenis")} />}
          <Field label="Kontak" value={item.kontak} onChange={set("kontak")} />
          <Field label="Alamat" value={item.alamat} onChange={set("alamat")} className="sm:col-span-2" />
          <label className="block text-sm font-semibold sm:col-span-2">
            Padukuhan
            <select className={input} value={item.padukuhan ?? ""} onChange={(e) => set("padukuhan")(e.target.value)}>
              <option value="">(belum ditentukan)</option>
              {PADUKUHAN.map((p) => (
                <option key={p.label} value={p.label}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <Field label="Latitude" value={item.lat} onChange={set("lat")} inputMode="decimal" placeholder="-7.96" />
          <Field label="Longitude" value={item.lng} onChange={set("lng")} inputMode="decimal" placeholder="110.22" />
          <Field label="Deskripsi" value={item.deskripsi} onChange={set("deskripsi")} area className="sm:col-span-2" />
          {"fasilitas" in item && (
            <Field label="Fasilitas" value={item.fasilitas} onChange={set("fasilitas")} className="sm:col-span-2" />
          )}
          <Field label="Sumber data (link)" value={item.sumber} onChange={set("sumber")} className="sm:col-span-2" />
          <div className="sm:col-span-2">
            <Foto key={pilih} value={item.foto} src={pratinjau[item.foto] ?? item.foto} onChange={set("foto")} />
          </div>
          <div className="sm:col-span-2">
            <button type="button" className={btnHapus} onClick={hapus}>
              <FiTrash2 aria-hidden="true" />
              Hapus Tempat Ini
            </button>
          </div>
        </div>
      ) : (
        <p className={`${kartu} h-fit text-sm text-slate-500`}>Tekan salah satu nama di daftar untuk mengubahnya, atau tekan “Tambah Tempat Baru”.</p>
      )}
    </div>
  );
}
