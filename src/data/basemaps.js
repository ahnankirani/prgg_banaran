// Peta dasar untuk /peta.
// Untuk menambah peta dasar baru (mis. orthophoto drone/foto udara desa), cukup tambahkan SATU entri
// ke BASEMAPS di bawah: { id, name, url, options, satellite: true }. Legenda dan MapView membacanya
// otomatis. Set `satellite: true` agar tombol "Label" dan gaya batas kontras tinggi aktif.
// Jangan gunakan tile Google (melanggar ToS).

const ESRI_KEY = process.env.NEXT_PUBLIC_ESRI_KEY;

// Dengan API key memakai endpoint ibasemaps-api; tanpa key memakai endpoint publik.
const ESRI_IMAGERY = ESRI_KEY
  ? `https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token=${ESRI_KEY}`
  : "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

const ESRI_LABELS =
  "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}";

const ESRI_ATTRIBUTION =
  "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community";

export const BASEMAPS = [
  {
    id: "esri",
    name: "Satelit (Esri)",
    satellite: true,
    url: ESRI_IMAGERY,
    options: { maxNativeZoom: 18, maxZoom: 19, attribution: ESRI_ATTRIBUTION },
  },
  {
    id: "osm",
    name: "OSM",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    options: {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    },
  },
];

// Label nama tempat/batas yang ditumpuk di atas citra satelit.
export const LABELS = {
  url: ESRI_LABELS,
  options: { maxNativeZoom: 18, maxZoom: 19, pane: "labels" },
};

// Peta dasar yang tampil pertama kali (id salah satu entri BASEMAPS).
export const DEFAULT_BASEMAP = "esri";
