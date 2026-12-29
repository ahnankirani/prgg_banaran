"use client";

import { FiPlus, FiTrash2 } from "react-icons/fi";
import { Field } from "./fields";
import { btn, btnHapus, input, kartu } from "./ui";

const sel = "min-h-12 w-24 rounded-lg border-2 border-slate-200 px-2 py-1 text-base";
const KELOMPOK = [
  ["sawah", "Luas Lahan Sawah (ha)"],
  ["nonsawah", "Luas Lahan Nonsawah (ha)"],
];

export default function PertanianForm({ data, onChange }) {
  const { tahun } = data;
  const setBaris = (grup, i, patch) => onChange({ ...data, [grup]: data[grup].map((r, a) => (a === i ? { ...r, ...patch } : r)) });
  const semua = (fn) => ({
    sawah: data.sawah.map(fn),
    nonsawah: data.nonsawah.map(fn),
    komoditas: data.komoditas.map(fn),
  });
  // Tahun baru disalin dari angka tahun terakhir.
  const tambahTahun = () =>
    onChange({
      ...data,
      tahun: [...tahun, Number(tahun.at(-1)) + 1],
      ...semua((r) => ({ ...r, values: [...r.values, r.values.at(-1)] })),
    });
  const hapusTahun = (i) => {
    if (!window.confirm(`Hapus semua data tahun ${tahun[i]}?`)) return;
    const buang = (arr) => arr.filter((_, a) => a !== i);
    onChange({ ...data, tahun: buang(tahun), ...semua((r) => ({ ...r, values: buang(r.values) })) });
  };

  const angkaTahunan = (grup, r, i) =>
    tahun.map((t, j) => (
      <td key={t} className="p-1">
        <input
          className={sel}
          inputMode="decimal"
          aria-label={`${r.label ?? r.nama} ${t}`}
          value={r.values[j]}
          onChange={(e) => setBaris(grup, i, { values: r.values.map((v, a) => (a === j ? e.target.value : v)) })}
        />
      </td>
    ));
  const kepala = (
    <thead>
      <tr>
        <th />
        {tahun.map((t) => (
          <th key={t} className="p-1 text-left text-xs text-slate-600">
            {t}
          </th>
        ))}
      </tr>
    </thead>
  );

  return (
    <div className="grid gap-4">
      <div className={kartu}>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={data.contoh} onChange={(e) => onChange({ ...data, contoh: e.target.checked })} />
          Tandai sebagai data contoh (matikan kalau sudah diisi data asli)
        </label>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold">Tahun:</span>
          {tahun.length > 1 &&
            tahun.map((t, i) => (
              <button key={t} type="button" className={btnHapus} onClick={() => hapusTahun(i)}>
                <FiTrash2 aria-hidden="true" />
                Hapus {t}
              </button>
            ))}
          <button type="button" className={btn} onClick={tambahTahun}>
            <FiPlus aria-hidden="true" />
            Tambah Tahun
          </button>
        </div>
      </div>

      {KELOMPOK.map(([grup, judul]) => (
        <div key={grup} className={`${kartu} overflow-x-auto`}>
          <h2 className="mb-2 font-bold">{judul}</h2>
          <table>
            {kepala}
            <tbody>
              {data[grup].map((r, i) => (
                <tr key={r.key}>
                  <th className="pr-3 text-left text-sm font-medium">{r.label}</th>
                  {angkaTahunan(grup, r, i)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      <h2 className="mt-2 font-bold">Komoditas</h2>
      {data.komoditas.map((k, i) => {
        const set = (key) => (v) => setBaris("komoditas", i, { [key]: v });
        return (
          <div key={k.id} className={`${kartu} grid gap-3 sm:grid-cols-3`}>
            <Field label="Nama" value={k.nama} onChange={set("nama")} />
            <label className="block text-sm font-semibold">
              Jenis lahan
              <select className={input} value={k.lahan} onChange={(e) => set("lahan")(e.target.value)}>
                <option>Sawah</option>
                <option>Nonsawah</option>
              </select>
            </label>
            <Field label="Produksi (ton)" value={k.produksi} onChange={set("produksi")} inputMode="decimal" />
            <Field label="Musim tanam" value={k.musim} onChange={set("musim")} className="sm:col-span-3" />
            <Field label="Deskripsi" value={k.deskripsi} onChange={set("deskripsi")} area className="sm:col-span-3" />
            <div className="overflow-x-auto sm:col-span-3">
              <div className="text-sm font-semibold">Luas tanam (ha)</div>
              <table>
                {kepala}
                <tbody>
                  <tr>
                    <td />
                    {angkaTahunan("komoditas", k, i)}
                  </tr>
                </tbody>
              </table>
            </div>
            <button
              type="button"
              className={`${btnHapus} justify-self-start`}
              onClick={() =>
                window.confirm(`Hapus komoditas "${k.nama}"?`) &&
                onChange({ ...data, komoditas: data.komoditas.filter((_, a) => a !== i) })
              }
            >
              <FiTrash2 aria-hidden="true" />
              Hapus Komoditas Ini
            </button>
          </div>
        );
      })}
      <button
        type="button"
        className={`${btn} justify-self-start`}
        onClick={() =>
          onChange({
            ...data,
            komoditas: [
              ...data.komoditas,
              { id: `k${Date.now()}`, nama: "", lahan: "Sawah", produksi: 0, musim: "", deskripsi: "", values: tahun.map(() => 0) },
            ],
          })
        }
      >
        <FiPlus aria-hidden="true" />
        Tambah Komoditas Baru
      </button>
    </div>
  );
}
