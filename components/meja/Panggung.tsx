"use client";

import { useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { ADEGAN, HALAMAN, rapikan } from "@/lib/adegan";
import { asset } from "@/lib/asset";
import { useAdeganKe, useKurangiGerak, useLayarKe, useWebGL } from "@/lib/useGerak";

const Dunia = dynamic(() => import("./Dunia"), { ssr: false });
const kosong = () => () => {};

/**
 * Ruangan 3D di belakang semua halaman. Tetap hidup saat berpindah halaman.
 * Gambar diam tampil lebih dulu selagi 3D dimuat, dan dipakai terus bila browser tidak mendukung WebGL.
 */
export default function Panggung() {
  const jalur = rapikan(usePathname());
  const router = useRouter();
  const klien = useSyncExternalStore(kosong, () => true, () => false);
  const webgl = useWebGL();
  const diam = useKurangiGerak();
  const layar = useLayarKe();
  const adegan = useAdeganKe();
  const [siap, setSiap] = useState(false);
  const depan = jalur === "/";
  const n = depan ? Math.min(adegan, ADEGAN.length - 1) : HALAMAN[jalur].henti;
  const perluGambar = !webgl || !siap;

  return (
    <div className="fixed inset-0 overflow-hidden bg-dinding">
      {perluGambar &&
        Array.from({ length: ADEGAN.length + 1 }, (_, i) => i)
          .filter((i) => i === n || (klien && !webgl && depan && Math.abs(i - n) === 1))
          .map((i) => (
            <picture key={i} className={`absolute inset-0 transition-opacity duration-700 ${i === n ? "opacity-100" : "opacity-0"}`}>
              <source media="(max-width: 899px)" srcSet={asset(`/images/adegan/tegak-${i}.webp`)} />
              <img src={asset(`/images/adegan/lebar-${i}.webp`)} alt="" className={`w-full object-cover ${depan ? "h-full" : "h-[66svh]"}`} />
            </picture>
          ))}
      {klien && webgl && <Dunia jalur={jalur} pergi={(ke) => router.push(ke)} aktif={depan || layar < 1} diam={diam} siap={siap} lapor={() => setSiap(true)} />}
      <div className="tirai-atas" style={depan ? undefined : { opacity: 1 }} />
      {depan && (
        <>
          <div className="tirai-samping" />
          <div className="tirai-bawah" />
        </>
      )}
    </div>
  );
}
