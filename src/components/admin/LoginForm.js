"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { FiArrowLeft, FiLogIn } from "react-icons/fi";
import { masuk } from "@/app/admin/actions";
import { btn, btnUtama, input, kartu } from "./ui";

export default function LoginForm() {
  const [state, action, pending] = useActionState(masuk, null);
  const [lihat, setLihat] = useState(false);
  return (
    <form action={action} className={`${kartu} w-full max-w-sm`}>
      <h1 className="text-2xl font-bold text-brand-dark">Login Admin</h1>
      <p className="mt-1 mb-5 text-sm text-slate-500">Dashboard data Kalurahan Banaran</p>
      <label className="block text-sm font-semibold">
        Password
        <input type={lihat ? "text" : "password"} name="password" required autoComplete="current-password" className={input} />
      </label>
      <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-base">
        <input type="checkbox" checked={lihat} onChange={(e) => setLihat(e.target.checked)} className="size-5" />
        Tampilkan password
      </label>
      {state?.pesan && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {state.pesan}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${btnUtama} mt-5 w-full`}>
        <FiLogIn aria-hidden="true" />
        {pending ? "Memeriksa…" : "Masuk"}
      </button>
      <Link href="/" className={`${btn} mt-3 w-full`}>
        <FiArrowLeft aria-hidden="true" />
        Kembali ke Website
      </Link>
    </form>
  );
}
