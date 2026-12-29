import Link from "next/link";
import {
  KEPENDUDUKAN,
  KEPENDUDUKAN_SUMBER,
  KEPENDUDUKAN_TAHUN,
} from "@/data/kependudukan";
import BarChart from "@/components/statistik/BarChart";

const fmt = (n) => n.toLocaleString("id-ID");

// Jumlah penduduk per padukuhan (grafik batang horizontal), dari data Profil Kalurahan.
export default function PendudukChart() {
  const subject = KEPENDUDUKAN.find((s) => s.id === "penduduk");
  const total = subject.measures.find((m) => m.key === "total");
  const items = subject.labels.map((label, i) => ({
    label: label.replace(/^Padukuhan\s+/, ""),
    value: total.values[i],
  }));
  const jumlah = total.values.reduce((s, v) => s + v, 0);

  return (
    <Link
      href="/peta?stat=penduduk"
      aria-label="Jumlah Penduduk: buka statistik kependudukan di halaman Peta"
      className="group mx-auto mt-[139px] block w-[calc(100%-32px)] max-w-[1384px] rounded-[32px] bg-white px-12 pt-12 pb-10 max-[700px]:mt-12 max-[700px]:px-4 max-[700px]:py-8 transition-shadow hover:shadow-[0_6px_24px_rgba(0,0,0,.18)]"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2 pl-2.5">
        <div>
          <h2 className="text-[40px] font-bold text-[#4a4d57] max-[700px]:text-3xl">
            Jumlah Penduduk
          </h2>
          <p className="mt-1 text-base text-muted">
            Per padukuhan, dalam {subject.unit} • {KEPENDUDUKAN_SUMBER}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted">Total {KEPENDUDUKAN_TAHUN}</p>
          <p className="text-[32px] leading-none font-bold text-brand-dark">
            {fmt(jumlah)}
          </p>
          <p className="mt-2 text-sm font-semibold text-link group-hover:underline">
            Lihat statistik lengkap &rarr;
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-3xl bg-card px-6 pt-6 pb-4 max-[700px]:px-3">
        <div className="min-w-[460px]">
          <BarChart
            items={items}
            unit={subject.unit}
            labelWidth={150}
            rowHeight={30}
            label="Jumlah penduduk per padukuhan"
          />
        </div>
      </div>
    </Link>
  );
}
