"use client";

import { useState } from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { Field } from "./fields";
import { btn, btnHapus, btnUtama, input, kartu } from "./ui";

const sel = "min-h-12 w-full min-w-24 rounded-lg border-2 border-slate-200 px-2 py-1 text-base";
const th = "px-1 py-2 text-left text-xs font-semibold text-slate-600";

export default function KependudukanForm({ data: semua, onChange: ubahSemua }) {
  const [aktif, setAktif] = useState(semua.tahunan.length - 1); // indeks tahun yang diedit
  const [tahunBaru, setTahunBaru] = useState("");
  const data = semua.tahunan[aktif] ?? semua.tahunan.at(-1);
  const onChange = (baru) => ubahSemua({ tahunan: semua.tahunan.map((t) => (t === data ? baru : t)) });

  const sudahAda = semua.tahunan.some((t) => Number(t.tahun) === Number(tahunBaru));
  const tahunValid = /^(19|20|21)\d\d$/.test(tahunBaru) && !sudahAda;
  // Tahun baru disalin dari tahun paling akhir, tinggal diubah angkanya.
  const tambahTahun = () => {
    const akhir = semua.tahunan.reduce((a, b) => (Number(b.tahun) > Number(a.tahun) ? b : a));
    ubahSemua({ tahunan: [...semua.tahunan, { ...structuredClone(akhir), tahun: Number(tahunBaru) }] });
    setAktif(semua.tahunan.length);
    setTahunBaru("");
  };
  const hapusTahun = () => {
    if (!window.confirm(`Hapus semua data tahun ${data?.tahun}?`)) return;
    ubahSemua({ tahunan: semua.tahunan.filter((t) => t !== data) });
    setAktif(0);
  };

  const [id, setId] = useState(data.subjects[0].id);
  const s = data.subjects.find((x) => x.id === id);
  const info = s.kind === "info";
  const simpanTopik = (baru) => onChange({ ...data, subjects: data.subjects.map((x) => (x.id === id ? baru : x)) });
  const barisKe = info ? s.rows.map((_, i) => i) : s.labels.map((_, i) => i);

  const setSel = (i, j, v) =>
    simpanTopik({ ...s, rows: s.rows.map((r, a) => (a === i ? r.map((c, b) => (b === j ? v : c)) : r)) });
  const setLabel = (i, v) => simpanTopik({ ...s, labels: s.labels.map((l, a) => (a === i ? v : l)) });
  const setNilai = (key, i, v) =>
    simpanTopik({
      ...s,
      measures: s.measures.map((m) => (m.key === key ? { ...m, values: m.values.map((x, a) => (a === i ? v : x)) } : m)),
    });
  const tambah = () =>
    simpanTopik(
      info
        ? { ...s, rows: [...s.rows, s.columns.map(() => "")] }
        : { ...s, labels: [...s.labels, ""], measures: s.measures.map((m) => ({ ...m, values: [...m.values, 0] })) }
    );
  const hapus = (i) => {
    const buang = (arr) => arr.filter((_, a) => a !== i);
    simpanTopik(
      info
        ? { ...s, rows: buang(s.rows) }
        : { ...s, labels: buang(s.labels), measures: s.measures.map((m) => ({ ...m, values: buang(m.values) })) }
    );
  };

  // Peringatan bila Total tidak sama dengan Laki-laki + Perempuan.
  const [total, laki, perempuan] = ["total|jml", "laki", "perempuan"].map((k) =>
    s.measures?.find((m) => new RegExp(`^(${k})$`).test(m.key))
  );
  const selisih =
    total && laki && perempuan
      ? s.labels.filter((_, i) => Number(total.values[i]) !== Number(laki.values[i]) + Number(perempuan.values[i]))
      : [];

  return (
    <>
      <div className={`${kartu} mb-4`}>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Pilih tahun">
          <span className="text-sm font-semibold">Tahun:</span>
          {semua.tahunan.map((t, i) => (
            <button
              key={t.tahun}
              type="button"
              aria-pressed={t === data}
              onClick={() => setAktif(i)}
              className={t === data ? btnUtama : btn}
            >
              {t.tahun}
            </button>
          ))}
          <input
            className="ml-auto min-h-12 w-36 rounded-lg border-2 border-slate-300 px-3 text-base"
            inputMode="numeric"
            placeholder="Tahun baru"
            aria-label="Tahun baru"
            value={tahunBaru}
            onChange={(e) => setTahunBaru(e.target.value.trim())}
          />
          <button type="button" className={btn} disabled={!tahunValid} onClick={tambahTahun}>
            <FiPlus aria-hidden="true" />
            Tambah Tahun
          </button>
        </div>
        {sudahAda && <p className="mt-2 text-sm text-red-600">Tahun itu sudah ada.</p>}
        <Field label={`Sumber data ${data.tahun}`} value={data.sumber} onChange={(v) => onChange({ ...data, sumber: v })} className="mt-4" />
        {semua.tahunan.length > 1 && (
          <button type="button" className={`${btnHapus} mt-3`} onClick={hapusTahun}>
            <FiTrash2 aria-hidden="true" />
            Hapus Tahun {data.tahun}
          </button>
        )}
      </div>

      <div className={kartu}>
        <label className="block text-sm font-semibold">
          Topik
          <select className={input} value={id} onChange={(e) => setId(e.target.value)}>
            {data.subjects.map((x) => (
              <option key={x.id} value={x.id}>
                {x.title}
              </option>
            ))}
          </select>
        </label>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                {info ? (
                  s.columns.map((c) => (
                    <th key={c} className={th}>
                      {c}
                    </th>
                  ))
                ) : (
                  <>
                    <th className={th}>{s.title}</th>
                    {s.measures.map((m) => (
                      <th key={m.key} className={th}>
                        {m.label}
                      </th>
                    ))}
                  </>
                )}
                <th />
              </tr>
            </thead>
            <tbody>
              {barisKe.map((i) => (
                <tr key={i}>
                  {info ? (
                    s.columns.map((c, j) => (
                      <td key={c} className="p-1">
                        <input className={sel} aria-label={`${c} baris ${i + 1}`} value={s.rows[i][j]} onChange={(e) => setSel(i, j, e.target.value)} />
                      </td>
                    ))
                  ) : (
                    <>
                      <td className="p-1">
                        <input className={`${sel} min-w-52`} aria-label={`Nama baris ${i + 1}`} value={s.labels[i]} onChange={(e) => setLabel(i, e.target.value)} />
                      </td>
                      {s.measures.map((m) => (
                        <td key={m.key} className="p-1">
                          <input className={sel} inputMode="numeric" aria-label={`${m.label} ${s.labels[i]}`} value={m.values[i]} onChange={(e) => setNilai(m.key, i, e.target.value)} />
                        </td>
                      ))}
                    </>
                  )}
                  <td className="p-1 text-right">
                    <button type="button" className={btnHapus} onClick={() => hapus(i)}>
                      <FiTrash2 aria-hidden="true" />
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" className={`${btn} mt-3`} onClick={tambah}>
          <FiPlus aria-hidden="true" />
          Tambah Baris
        </button>

        {selisih.length > 0 && (
          <p className="mt-3 text-sm text-amber-700">
            Total tidak sama dengan Laki-laki + Perempuan di: {selisih.join(", ")}. Tetap bisa disimpan.
          </p>
        )}
        {"catatan" in s && (
          <Field label="Catatan di bawah tabel" value={s.catatan} onChange={(v) => simpanTopik({ ...s, catatan: v })} area className="mt-4" />
        )}
      </div>
    </>
  );
}
