// Lapisan peta untuk Legenda. Setiap layer dimuat dari file GeoJSON di /public/geojson/.
// Selama file belum ada, toggle ditampilkan nonaktif ("belum ada data"); begitu file ada, otomatis aktif.
// satStyle (opsional): gaya berkontras tinggi yang dipakai saat peta dasar satelit aktif.
// Data HARUS berkoordinat WGS84 (EPSG:4326). Urutan array = urutan tumpukan (yang bawah tampil paling atas).
//   defaultOn: true  -> langsung tampil saat halaman dibuka (jika file ada)

export const LAYERS = [
  {
    id: "kel",
    name: "Batas Kelurahan",
    url: "/geojson/batas-kalurahan.geojson",
    color: "#5b6b8c",
    dashed: true,
    defaultOn: true,
    style: { color: "#5b6b8c", weight: 3, dashArray: "8 6", fill: true, fillOpacity: 0 },
    satStyle: { color: "#ffe600", weight: 3.5, dashArray: "8 6", fill: true, fillOpacity: 0 },
  },
  {
    id: "pdk",
    name: "Batas Padukuhan",
    url: "/geojson/batas-padukuhan.geojson",
    color: "#d9a900",
    dashed: true,
    defaultOn: true,
    style: { color: "#d9a900", weight: 2, dashArray: "4 4", fill: true, fillOpacity: 0 },
    satStyle: { color: "#ffffff", weight: 2.5, dashArray: "4 4", fill: true, fillOpacity: 0 },
  },
  {
    id: "ju",
    name: "Jalan Utama",
    url: "/geojson/jalan-utama.geojson",
    color: "#f0603c",
    style: { color: "#f0603c", weight: 5 },
    satStyle: { color: "#ff9d5c", weight: 5 },
  },
  {
    id: "jl",
    name: "Jalan Lokal",
    url: "/geojson/jalan-lokal.geojson",
    color: "#9aa6bd",
    style: { color: "#9aa6bd", weight: 3 },
    satStyle: { color: "#f1f3f8", weight: 3 },
  },
  {
    id: "sg",
    name: "Sungai",
    url: "/geojson/sungai.geojson",
    color: "#0d5cff",
    style: { color: "#2f7bff", weight: 4, opacity: 0.85 },
    satStyle: { color: "#38d9ff", weight: 4, opacity: 0.95 },
  },
  // Peta persebaran lahan pertanian. Otomatis dinyalakan saat tab "Pertanian" dibuka.
  // File saat ini hanya CONTOH (dummy), ganti dengan GeoJSON asli.
  {
    id: "sawah",
    name: "Lahan Sawah",
    url: "/geojson/lahan-sawah.geojson",
    color: "#4caf50",
    style: { color: "#2e7d32", weight: 2, fill: true, fillColor: "#4caf50", fillOpacity: 0.45 },
  },
  {
    id: "nonsawah",
    name: "Lahan Nonsawah",
    url: "/geojson/lahan-nonsawah.geojson",
    color: "#f0b44c",
    style: { color: "#c98a1c", weight: 2, fill: true, fillColor: "#f0b44c", fillOpacity: 0.45 },
  },
];

// Nama atribut (kolom tabel SHP) yang dipakai sebagai label saat di-hover, dicoba berurutan.
export const NAME_PROPS = ["NAMOBJ", "WADMKD", "NAMA", "Nama", "NAME", "Name", "name", "DUSUN", "Dusun", "PADUKUHAN", "Padukuhan", "REMARK"];
