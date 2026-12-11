// Grafik batang horizontal (HTML/CSS murni, tanpa library). Dipakai di beranda dan jendela statistik kependudukan.
//   items: [{ label, value }]   unit: "jiwa"   highlight: indeks batang yang diberi warna penuh (opsional)
const fmt = (n) => n.toLocaleString("id-ID");

// Skala sumbu "bulat": langkah 1/2/5 × 10^n dengan sekitar 5 garis bantu.
export function niceScale(max) {
  const raw = Math.max(max, 1) / 5;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const f = raw / pow;
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pow;
  const top = Math.ceil(max / step) * step;
  return { step, top, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step) };
}

const tickLabel = (t) => (t >= 10000 ? `${fmt(t / 1000)}K` : fmt(t));

export default function BarChart({ items, unit = "", highlight = null, rowHeight = 32, labelWidth = 150, label }) {
  const { top, ticks } = niceScale(Math.max(...items.map((i) => i.value), 1));
  const rows = { gridTemplateRows: `repeat(${items.length}, ${rowHeight}px)` };

  return (
    <figure className="m-0" aria-label={label}>
      <div className="grid gap-x-3" style={{ gridTemplateColumns: `${labelWidth}px 1fr` }}>
        <div className="grid" style={rows}>
          {items.map((it) => (
            <span key={it.label} className="flex items-center justify-end text-right text-sm leading-tight text-[#4a4d57]">
              {it.label}
            </span>
          ))}
        </div>

        <div className="relative">
          {ticks.map((t) => (
            <span key={t} className="absolute inset-y-0 w-px bg-[#dfe3ea]" style={{ left: `${(t / top) * 100}%` }} aria-hidden="true" />
          ))}
          <div className="relative grid" style={rows}>
            {items.map((it, i) => {
              const on = highlight === null || highlight === i;
              return (
                <div key={it.label} className="flex items-center">
                  <div
                    className={`h-3 min-w-px rounded-r-sm ${on ? "bg-brand" : "bg-[#a9bfdb]"}`}
                    style={{ width: `${(it.value / top) * 100}%` }}
                    role="img"
                    aria-label={`${it.label}: ${fmt(it.value)} ${unit}`}
                  />
                  <span className={`ml-2 text-xs ${on ? "font-bold text-brand-dark" : "text-muted"}`}>{fmt(it.value)}</span>
                </div>
              );
            })}
          </div>
          <div className="relative mt-2 h-5 text-xs text-muted">
            {ticks.map((t, i) => (
              <span
                key={t}
                className="absolute"
                style={{ left: `${(t / top) * 100}%`, transform: i === 0 ? "none" : "translateX(-50%)" }}
              >
                {tickLabel(t)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </figure>
  );
}
