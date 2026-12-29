"use client";

import { useEffect, useState } from "react";
import { KEPENDUDUKAN_TAHUN, KEPENDUDUKAN_TAHUNAN } from "@/data/kependudukan";
import BarChart from "./BarChart";

const fmt = (n) => n.toLocaleString("id-ID");
const sum = (a) => a.reduce((s, v) => s + v, 0);

const ChartIcon = () => (
  <svg className="size-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 20V10M12 20V4M18 20v-7" strokeLinecap="round" />
  </svg>
);
const GridIcon = () => (
  <svg className="size-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
);

const th = "bg-brand-soft px-4 py-3 text-left font-semibold text-brand-dark";
const td = "border-b border-[#eceef2] px-4 py-2.5";

function InfoTable({ subject }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            {subject.columns.map((c) => (
              <th key={c} className={th}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {subject.rows.map((r, i) => (
            <tr key={i}>
              {r.map((cell, j) => (
                <td key={j} className={td}>
                  {cell || "-"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BarSubject({ subject, view, tahun }) {
  const [measureKey, setMeasureKey] = useState(subject.measures[0].key);
  const measure = subject.measures.find((m) => m.key === measureKey) ?? subject.measures[0];
  const items = subject.labels.map((label, i) => ({ label: label.replace(/^Padukuhan\s+/, ""), value: measure.values[i] ?? 0 }));
  const first = subject.measures[0];
  const top = items.reduce((b, it, i, a) => (it.value > a[b].value ? i : b), 0);

  return (
    <>
      <div className="mb-5 grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))" }}>
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4">
          <div className="text-sm text-slate-500">{/^(total|jumlah)/i.test(measure.label) ? measure.label : `Total ${measure.label}`}</div>
          <div className="mt-2 text-3xl font-bold text-brand-dark">{fmt(sum(measure.values))}</div>
          <div className="mt-2 text-xs text-slate-400">
            {subject.unit} • {tahun}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4">
          <div className="text-sm text-slate-500">Terbanyak</div>
          <div className="mt-2 text-lg leading-tight font-bold text-slate-900">{items[top].label}</div>
          <div className="mt-2 text-xs text-slate-400">
            {fmt(items[top].value)} {subject.unit}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white">
        {subject.measures.length > 1 && view === "grafik" && (
          <div className="flex flex-wrap gap-2 border-b border-slate-100 px-5 py-3" role="group" aria-label="Pilih data">
            {subject.measures.map((m) => (
              <button
                key={m.key}
                type="button"
                aria-pressed={m.key === measure.key}
                onClick={() => setMeasureKey(m.key)}
                className={`cursor-pointer rounded-full border px-3.5 py-1 text-sm font-semibold ${
                  m.key === measure.key
                    ? "border-brand bg-brand text-white"
                    : "border-slate-200 text-slate-700 hover:bg-brand-soft"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}

        {view === "grafik" ? (
          <div className="overflow-x-auto p-5 sm:p-7">
            <div className="min-w-[520px]">
              <BarChart items={items} unit={subject.unit} label={`${subject.title} (${measure.label})`} />
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr>
                  <th className={th}>{subject.title}</th>
                  {subject.measures.map((m) => (
                    <th key={m.key} className={`${th} text-right`}>
                      {m.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {subject.labels.map((label, i) => (
                  <tr key={label}>
                    <td className={td}>{label}</td>
                    {subject.measures.map((m) => (
                      <td key={m.key} className={`${td} text-right`}>
                        {fmt(m.values[i] ?? 0)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="font-bold">
                  <td className="bg-brand-soft px-4 py-2.5">Jumlah</td>
                  {subject.measures.map((m) => (
                    <td key={m.key} className="bg-brand-soft px-4 py-2.5 text-right">
                      {fmt(sum(m.values))}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
      {first && subject.catatan && <p className="mt-3 text-xs text-amber-700">{subject.catatan}</p>}
      {subject.notes?.length ? <p className="mt-3 text-xs text-slate-500">{subject.notes.join(" • ")}</p> : null}
    </>
  );
}

// Jendela statistik kependudukan (potret per tahun, tahunnya bisa dipilih). Dibuka dari panel Kependudukan di halaman Peta.
export default function KependudukanModal({ initialId, onClose }) {
  const [tahun, setTahun] = useState(KEPENDUDUKAN_TAHUN);
  const data = KEPENDUDUKAN_TAHUNAN.find((t) => t.tahun === tahun);
  const [subjectId, setSubjectId] = useState(initialId ?? data.subjects[0].id);
  const [view, setView] = useState("grafik");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const subject = data.subjects.find((s) => s.id === subjectId) ?? data.subjects[0];

  const toggleBtn = (id, text, icon) => (
    <button
      type="button"
      onClick={() => setView(id)}
      aria-pressed={view === id}
      className={`flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
        view === id ? "bg-brand-dark text-white" : "text-slate-600 hover:bg-slate-50"
      }`}
    >
      {icon}
      {text}
    </button>
  );

  return (
    <div
      className="fixed inset-0 z-[3000] flex items-center justify-center bg-black/55 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Statistik kependudukan"
        className="relative max-h-[calc(100vh-32px)] w-[min(1200px,100%)] overflow-auto rounded-3xl bg-slate-50 p-5 font-sans sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute top-3 right-4 z-10 size-9 cursor-pointer text-3xl leading-none text-slate-600"
        >
          &times;
        </button>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <aside className="h-fit overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="bg-brand px-5 py-3.5 text-lg font-bold text-white">Subjek Statistik</div>
            <ul className="flex gap-1 overflow-x-auto p-2.5 lg:block lg:space-y-1 lg:overflow-visible">
              {data.subjects.map((s) => (
                <li key={s.id} className="flex-none">
                  <button
                    type="button"
                    onClick={() => setSubjectId(s.id)}
                    aria-current={s.id === subject.id}
                    className={`w-full cursor-pointer rounded-lg px-4 py-3 text-left text-base whitespace-nowrap lg:whitespace-normal ${
                      s.id === subject.id ? "bg-brand-soft font-semibold text-brand-dark" : "text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    {s.title}
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <section className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 pr-10">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{subject.title}</h2>
                <p className="mt-1 text-xs text-slate-500">
                  {data.sumber}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                  Tahun
                  <select
                    value={tahun}
                    onChange={(e) => setTahun(Number(e.target.value))}
                    className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2"
                  >
                    {KEPENDUDUKAN_TAHUNAN.map((t) => (
                      <option key={t.tahun} value={t.tahun}>
                        {t.tahun}
                      </option>
                    ))}
                  </select>
                </label>
                {subject.kind === "bar" && (
                  <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1">
                    {toggleBtn("grafik", "Grafik", <ChartIcon />)}
                    {toggleBtn("tabel", "Tabel", <GridIcon />)}
                  </div>
                )}
              </div>
            </div>

            {subject.kind === "bar" ? (
              <BarSubject key={`${tahun}-${subject.id}`} subject={subject} view={view} tahun={tahun} />
            ) : (
              <InfoTable subject={subject} />
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
