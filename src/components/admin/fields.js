"use client";

import { useRef, useState } from "react";
import { FiCamera, FiTrash2 } from "react-icons/fi";
import { btnHapus, btnUtama, input } from "./ui";

export function Field({ label, value, onChange, area, list, className = "", ...props }) {
  const Tag = area ? "textarea" : "input";
  return (
    <label className={`block text-sm font-semibold ${className}`}>
      {label}
      <Tag
        className={input}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        list={list}
        {...(area && { rows: 4 })}
        {...props}
      />
    </label>
  );
}

// Perkecil foto di browser (maks 1400px, JPEG) supaya upload ringan dan repo tidak membengkak.
async function perkecil(file) {
  const img = await createImageBitmap(file);
  const skala = Math.min(1, 1400 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * skala);
  canvas.height = Math.round(img.height * skala);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}

// value: null, data URL (belum disimpan), atau path tersimpan. src: alamat untuk pratinjau.
export function Foto({ value, src, onChange }) {
  const [galat, setGalat] = useState("");
  const pemilih = useRef(null);
  return (
    <div className="text-base">
      <div className="font-semibold">Foto</div>
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="mt-1 h-36 rounded-lg border border-slate-200 object-contain" />
      ) : (
        <p className="mt-1 text-slate-500">Belum ada foto.</p>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button type="button" className={btnUtama} onClick={() => pemilih.current.click()}>
          <FiCamera aria-hidden="true" />
          {value ? "Ganti Foto" : "Pilih Foto"}
        </button>
        <input
          ref={pemilih}
          type="file"
          accept="image/*"
          hidden
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            setGalat("");
            try {
              onChange(await perkecil(file));
            } catch {
              setGalat("File ini tidak bisa dibaca sebagai foto. Pakai JPG atau PNG.");
            }
          }}
        />
        {value && (
          <button type="button" className={btnHapus} onClick={() => onChange(null)}>
            <FiTrash2 aria-hidden="true" />
            Hapus Foto
          </button>
        )}
      </div>
      {galat && <p className="mt-1 text-red-600">{galat}</p>}
    </div>
  );
}
