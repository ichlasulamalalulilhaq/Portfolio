"use client";

import { useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { asset } from "@/lib/asset";
import { useKurangiGerak, useLayarKe, useWebGL } from "@/lib/useGerak";

const Dunia = dynamic(() => import("./Dunia"), { ssr: false });
const kosong = () => () => {};

const HENTI: Record<string, number> = { "/projects": 2, "/about": 3, "/gallery": 4, "/contact": 5 };
const JUMLAH = 6;

/**
 * Ruangan 3D di belakang semua halaman. Tetap hidup saat berpindah halaman.
 * Gambar diam tampil lebih dulu selagi 3D dimuat, dan dipakai terus bila browser tidak mendukung WebGL.
 */
export default function Panggung() {
  const jalur = usePathname().replace(/\/$/, "") || "/";
  const router = useRouter();
  const klien = useSyncExternalStore(kosong, () => true, () => false);
  const webgl = useWebGL();
  const diam = useKurangiGerak();
  const layar = useLayarKe();
  const [siap, setSiap] = useState(false);
  const depan = !(jalur in HENTI);
  const n = depan ? Math.min(layar, JUMLAH - 1) : HENTI[jalur];
  const perluGambar = !webgl || !siap;

  return (
    <div className="fixed inset-x-0 bottom-0 top-[68px] overflow-hidden bg-langit">
      {perluGambar &&
        Array.from({ length: JUMLAH }, (_, i) => i)
          .filter((i) => i === n || (klien && !webgl && depan && Math.abs(i - n) === 1))
          .map((i) => (
            <picture key={i} className={`absolute inset-0 transition-opacity duration-500 ${i === n ? "opacity-100" : "opacity-0"}`}>
              <source media="(max-width: 899px)" srcSet={asset(`/images/ruang/tegak-${i}.webp`)} />
              <img src={asset(`/images/ruang/lebar-${i}.webp`)} alt="" className={`w-full object-cover ${depan ? "h-full" : "h-[calc(62svh-68px)]"}`} />
            </picture>
          ))}
      {klien && webgl && <Dunia jalur={jalur} pergi={(ke) => router.push(ke)} aktif={depan ? layar <= JUMLAH : layar < 1} diam={diam} siap={siap} lapor={() => setSiap(true)} />}
    </div>
  );
}
