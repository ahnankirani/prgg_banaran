// Daftar 13 padukuhan Kalurahan Banaran (nomor + nama). Dipakai dropdown di dashboard
// dan panel "Padukuhan" di peta, supaya penulisannya selalu sama.

const DAFTAR = [
  ["I", "Jati"],
  ["II", "Bunder Wetan"],
  ["III", "Bunder Tengah"],
  ["IV", "Bunder Kulon"],
  ["V", "Pundung"],
  ["VI", "Sidakan"],
  ["VII", "Kenteng"],
  ["VIII", "Banaran"],
  ["IX", "Jalan"],
  ["X", "Jonggrangan"],
  ["XI", "Bleberan"],
  ["XII", "Sawahan"],
  ["XIII", "Sidorejo"],
];

// Nilai yang disimpan di data tiap tempat, misalnya "VI (Sidakan)".
export const PADUKUHAN = DAFTAR.map(([no, nama]) => ({ no, nama, label: `${no} (${nama})` }));
export const PADUKUHAN_LABELS = PADUKUHAN.map((p) => p.label);

// Penanda filter peta untuk tempat yang padukuhannya belum diisi.
export const TANPA_PADUKUHAN = "__none";

// Apakah tempat p lolos filter pdk? (pdk: null = semua, TANPA_PADUKUHAN, atau label padukuhan)
export function cocokPadukuhan(p, pdk) {
  if (pdk == null) return true;
  return pdk === TANPA_PADUKUHAN ? !p.padukuhan : p.padukuhan === pdk;
}
