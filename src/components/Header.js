"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Beranda" },
  { href: "/peta", label: "Peta" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header
      className="sticky top-0 z-[1200] flex h-24 flex-none items-center justify-between bg-white px-14 shadow-[0_1px_0_#e3e7ee] max-[1100px]:px-6 max-[700px]:h-auto max-[700px]:flex-wrap max-[700px]:gap-2 max-[700px]:px-4 max-[700px]:py-3"
    >
      <Link href="/" className="flex items-center gap-3">
        <Image
          src="/images/logo-banaran.jpg"
          alt="Logo Kalurahan Banaran"
          width={150}
          height={150}
          priority
          className="size-20 flex-none object-contain"
        />
        <div>
          <h1 className="font-serif text-[32px] leading-none font-bold max-[700px]:text-2xl">
            Kalurahan Banaran
          </h1>
          <span className="font-serif text-[19px] text-muted">Kapanewon Galur</span>
        </div>
      </Link>

      <nav className="mr-[100px] flex items-center gap-[22px] max-[1100px]:mr-0">
        {NAV.map((n) => {
          const active = pathname === n.href;
          return (
            <Link
              key={n.href}
              href={n.href}
              className={`rounded-full px-5 py-2 font-raleway text-xl font-semibold max-[700px]:px-3.5 max-[700px]:py-1.5 max-[700px]:text-base ${
                active ? "bg-brand text-white" : "text-brand-dark"}`}
            >
              {n.label}
            </Link>
          );
        })}
        <Link
          href="/login"
          prefetch={false}
          aria-label="Login admin"
          title="Login admin"
          className="grid size-11 flex-none place-items-center rounded-full text-brand-dark hover:bg-brand-soft"
        >
          <svg className="size-6 fill-none stroke-current stroke-2" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" strokeLinecap="round" />
          </svg>
        </Link>
      </nav>
    </header>
  );
}
