"use client";

import { LuBuilding2, LuMapPinned, LuPlane, LuSearch, LuStore, LuUsers, LuWheat } from "react-icons/lu";

// Ikon kategori (react-icons, set Lucide). Dipakai di sidebar yang terbuka dan di rel ikon saat sidebar dilipat.
const ICONS = {
  "Ekonomi Kreatif": LuStore,
  Pariwisata: LuPlane,
  "Fasilitas Umum": LuBuilding2,
  Padukuhan: LuMapPinned,
  Kependudukan: LuUsers,
  Pertanian: LuWheat,
  Cari: LuSearch,
};

export default function CategoryIcon({ name, className = "size-5" }) {
  const Icon = ICONS[name] ?? LuSearch;
  return <Icon className={`${className} flex-none`} aria-hidden="true" />;
}
