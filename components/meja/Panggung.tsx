"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { asset } from "@/lib/asset";
import { useKurangiGerak, useLayarPertama, useWebGL } from "@/lib/useGerak";

const Dunia = dynamic(() => import("./Dunia"), { ssr: false });
const kosong = () => () => {};

const GAMBAR: Record<string, string> = { "/about": "tentang", "/projects": "proyek", "/gallery": "galeri", "/contact": "kontak" };

/** Meja 3D di belakang bagian atas setiap halaman. Tetap hidup saat berpindah halaman. */
export default function Panggung() {
  const jalur = usePathname().replace(/\/$/, "") || "/";
  const router = useRouter();
  const klien = useSyncExternalStore(kosong, () => true, () => false);
  const webgl = useWebGL();
  const diam = useKurangiGerak();
  const terlihat = useLayarPertama();
  const depan = !(jalur in GAMBAR);

  return (
    <div className="absolute inset-x-0 top-0 h-svh min-h-[640px] overflow-hidden bg-langit">
      {klien && webgl && <Dunia jalur={jalur} pergi={(ke) => router.push(ke)} aktif={terlihat} diam={diam} />}
      {/* Menjaga judul halaman tetap terbaca di atas benda 3D */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-700 bg-[linear-gradient(to_bottom,#c6e6ef_24%,transparent_36%)] lg:bg-[linear-gradient(to_right,#c6e6ef_37%,transparent_50%)] ${depan ? "opacity-0" : "opacity-100"}`}
      />
      {klien && !webgl && (
        <Image
          key={jalur}
          src={asset(`/images/meja/${GAMBAR[jalur] ?? "beranda"}.webp`)}
          alt=""
          width={1200}
          height={1000}
          className={
            depan
              ? "absolute right-1/2 translate-x-1/2 bottom-0 w-[130%] max-w-none lg:right-0 lg:translate-x-0 lg:bottom-[4%] lg:w-[62%] object-contain"
              : "absolute right-1/2 translate-x-1/2 top-[25%] h-[30%] lg:right-[6%] lg:translate-x-0 lg:top-[7%] lg:h-[52%] w-auto object-contain"
          }
        />
      )}
    </div>
  );
}
