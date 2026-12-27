"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const TAUTAN = [
  { href: "/projects", nama: "Proyek" },
  { href: "/about", nama: "Tentang" },
  { href: "/gallery", nama: "Galeri" },
  { href: "/contact", nama: "Kontak" },
];

export default function Navbar() {
  const jalur = usePathname().replace(/\/$/, "") || "/";
  const [gulir, setGulir] = useState(false);
  const [bukaDi, setBukaDi] = useState<string | null>(null);
  // Menu tertutup sendiri begitu halaman berganti.
  const buka = bukaDi === jalur;

  useEffect(() => {
    const f = () => setGulir(window.scrollY > 24);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${gulir || buka || jalur !== "/" ? "bg-white border-b border-garis" : "border-b border-transparent"}`}>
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
              className={`py-2 font-semibold text-[15px] border-b-2 ${jalur === t.href ? "border-pos" : "border-transparent hover:border-tinta"}`}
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
            <Link key={t.href} href={t.href} aria-current={jalur === t.href ? "page" : undefined} className={`py-3 text-xl font-semibold border-t border-garis ${jalur === t.href ? "text-pos" : ""}`}>
              {t.nama}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
