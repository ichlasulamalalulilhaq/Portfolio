"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const TAUTAN = [
  { href: "/projects", nama: "Proyek" },
  { href: "/about", nama: "Tentang" },
  { href: "/gallery", nama: "Galeri" },
  { href: "/contact", nama: "Kontak" },
];

export default function Navbar() {
  const jalur = usePathname().replace(/\/$/, "") || "/";
  const [bukaDi, setBukaDi] = useState<string | null>(null);
  // Menu tertutup sendiri begitu halaman berganti.
  const buka = bukaDi === jalur;

  return (
    <header data-buka={buka || undefined} className="kepala fixed inset-x-0 top-0 z-50">
      <nav aria-label="Utama" className="mx-auto max-w-[1240px] px-5 sm:px-8 h-[68px] flex items-center justify-between">
        <Link href="/" className="font-bold text-lg tracking-tight">
          Ichlasul Amal
        </Link>
        <div className="hidden md:flex items-center gap-9">
          {TAUTAN.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              aria-current={jalur === t.href ? "page" : undefined}
              className={`py-2 font-semibold text-[15px] border-b-2 ${jalur === t.href ? "border-tinta" : "border-transparent hover:border-tinta"}`}
            >
              {t.nama}
            </Link>
          ))}
        </div>
        <button
          type="button"
          className="md:hidden h-11 px-3 -mr-3 font-semibold"
          aria-expanded={buka}
          aria-controls="menu-hp"
          onClick={() => setBukaDi(buka ? null : jalur)}
        >
          {buka ? "Tutup" : "Menu"}
        </button>
      </nav>
      {buka && (
        <div id="menu-hp" className="md:hidden px-5 pb-5 flex flex-col">
          {TAUTAN.map((t) => (
            <Link key={t.href} href={t.href} aria-current={jalur === t.href ? "page" : undefined} className={`py-3 text-xl font-semibold border-t border-tinta/15 ${jalur === t.href ? "underline underline-offset-8 decoration-2" : ""}`}>
              {t.nama}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
