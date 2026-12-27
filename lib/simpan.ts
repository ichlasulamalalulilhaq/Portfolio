"use client";

import { useSyncExternalStore } from "react";

/** Penyimpan kecil yang dipakai bersama oleh teks halaman dan benda 3D. */
export function buatSimpan<T>(awal: T) {
  let isi = awal;
  const pendengar = new Set<() => void>();
  return {
    baca: () => isi,
    tulis: (baru: T) => {
      isi = baru;
      pendengar.forEach((f) => f());
    },
    useNilai: () =>
      useSyncExternalStore(
        (f) => {
          pendengar.add(f);
          return () => pendengar.delete(f);
        },
        () => isi,
        () => awal,
      ),
  };
}

export type Laju = "kecil" | "pas" | "besar";
export const lajuBelajar = buatSimpan<Laju>("pas");
export const latihan = buatSimpan({ langkah: 0, rugi: 0 });
/** Tahun yang disorot pada diagram hujan. null berarti semua. */
export const tahunHujan = buatSimpan<number | null>(null);
