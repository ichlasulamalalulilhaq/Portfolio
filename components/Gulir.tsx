"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { ADEGAN, campur, guliran, HALAMAN, halus, rapikan } from "@/lib/adegan";
import { useKurangiGerak } from "@/lib/useGerak";

/**
 * Guliran halus, sekaligus pengatur semua yang bergantung padanya:
 * posisi kamera 3D, warna dinding, dan kemunculan teks tiap bagian.
 */
export default function Gulir() {
  const jalur = rapikan(usePathname());
  const diam = useKurangiGerak();
  const lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    if (diam) return;
    const l = new Lenis({ autoRaf: true, lerp: 0.085, wheelMultiplier: 0.9, anchors: { offset: 0 } });
    lenis.current = l;
    return () => {
      l.destroy();
      lenis.current = null;
    };
  }, [diam]);

  useEffect(() => {
    const akar = document.documentElement;
    const cat = (w: string) => {
      guliran.warna = w;
      akar.style.setProperty("--dinding", w);
    };
    // Hentikan sisa guliran dari halaman sebelumnya.
    lenis.current?.resize();
    lenis.current?.scrollTo(window.scrollY, { immediate: true, force: true });

    // Kepala halaman berlatar putih begitu lembar isi lewat di bawahnya.
    const kepala = () => akar.toggleAttribute("data-lembar", jalur !== "/" && window.scrollY > window.innerHeight * 0.62 - 90);
    kepala();
    if (jalur !== "/") {
      window.addEventListener("scroll", kepala, { passive: true });
      const awal = guliran.warna;
      const tuju = HALAMAN[jalur].warna;
      akar.style.setProperty("--tirai", "0");
      const mulai = performance.now();
      let id = 0;
      const f = (t: number) => {
        const k = diam ? 1 : halus(0, 900, t - mulai);
        cat(campur(awal, tuju, k));
        if (k < 1) id = requestAnimationFrame(f);
      };
      id = requestAnimationFrame(f);
      return () => {
        cancelAnimationFrame(id);
        window.removeEventListener("scroll", kepala);
      };
    }

    const bagian = [...document.querySelectorAll<HTMLElement>("[data-adegan]")];
    const isi = bagian.map((b) => [...b.querySelectorAll<HTMLElement>("[data-muncul]")]);
    const titik = [...document.querySelectorAll<HTMLElement>("[data-titik]")];
    let letak: [number, number][] = [];
    const ukur = () => {
      const h = window.innerHeight;
      letak = bagian.map((b) => [b.offsetTop, b.offsetTop + b.offsetHeight - h]);
      jalan();
    };
    const jalan = () => {
      const y = window.scrollY;
      let s = 0;
      let tetap = 0.5;
      for (let i = 0; i < letak.length; i++) {
        const [a, b] = letak[i];
        const lanjut = letak[i + 1]?.[0] ?? Infinity;
        if (y < b || i === letak.length - 1) {
          s = i;
          tetap = b > a ? Math.min(1, Math.max(0, (y - a) / (b - a))) : 0.5;
          break;
        }
        if (y < lanjut) {
          const f = (y - b) / (lanjut - b);
          s = i + f;
          tetap = 1 - f;
          break;
        }
      }
      guliran.s = s;
      guliran.diam = tetap;
      const a = Math.min(ADEGAN.length - 2, Math.floor(s));
      cat(campur(ADEGAN[a].warna, ADEGAN[a + 1].warna, halus(0.15, 0.85, s - a)));
      akar.style.setProperty("--tirai", String(halus(0.3, 0.8, s)));
      isi.forEach((daftar, i) => {
        const d = s - i;
        daftar.forEach((el, k) => {
          // Baris demi baris: yang di bawah muncul sedikit belakangan.
          const j = Math.min(0.12, k * 0.035);
          const tampak = d < 0 ? halus(-0.42 + j, -0.08 + j * 0.6, d) : 1 - halus(0.06, 0.34, d);
          el.style.opacity = String(tampak);
          el.style.transform = diam ? "" : `translate3d(0, ${((1 - tampak) * (d < 0 ? 46 : -34)).toFixed(1)}px, 0)`;
        });
        bagian[i].inert = Math.abs(d) > 0.5;
      });
      titik.forEach((t, i) => t.toggleAttribute("data-kini", Math.round(s) === i));
    };
    ukur();
    const ro = new ResizeObserver(ukur);
    ro.observe(document.body);
    window.addEventListener("scroll", jalan, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", jalan);
    };
  }, [jalur, diam]);

  return null;
}
