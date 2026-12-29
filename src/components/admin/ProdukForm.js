"use client";

import { FiPlus, FiTrash2 } from "react-icons/fi";
import { Field, Foto } from "./fields";
import { btn, btnHapus, kartu } from "./ui";

export default function ProdukForm({ data, onChange, pratinjau }) {
  const set = (i, k) => (v) => onChange(data.map((p, j) => (j === i ? { ...p, [k]: v } : p)));
  const src = (img) => pratinjau[img] ?? (img?.startsWith("data:") ? img : `/images/${img}`);

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        {data.map((p, i) => (
          <div key={i} className={`${kartu} grid h-fit gap-3`}>
            <Field label="Nama" value={p.nama} onChange={set(i, "nama")} />
            <Field label="Kategori" value={p.kategori} onChange={set(i, "kategori")} />
            <Field label="Deskripsi" value={p.deskripsi} onChange={set(i, "deskripsi")} area />
            <Foto value={p.img} src={src(p.img)} onChange={set(i, "img")} />
            <button
              type="button"
              className={`${btnHapus} mt-2 justify-self-start border-dashed`}
              onClick={() => window.confirm(`Hapus "${p.nama}"?`) && onChange(data.filter((_, j) => j !== i))}
            >
              <FiTrash2 aria-hidden="true" />
              Hapus Produk Ini
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        className={`${btn} mt-4`}
        onClick={() => onChange([...data, { kategori: "", nama: "", img: null, deskripsi: "" }])}
      >
        <FiPlus aria-hidden="true" />
        Tambah Produk Baru
      </button>
    </>
  );
}
