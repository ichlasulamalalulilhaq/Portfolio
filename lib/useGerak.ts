"use client";

import { useSyncExternalStore } from "react";

const KUERI = "(prefers-reduced-motion: reduce)";

/** true bila pengguna meminta gerakan dikurangi di pengaturan perangkatnya. */
export function useKurangiGerak(): boolean {
  return useSyncExternalStore(
    (ubah) => {
      const m = window.matchMedia(KUERI);
      m.addEventListener("change", ubah);
      return () => m.removeEventListener("change", ubah);
    },
    () => window.matchMedia(KUERI).matches,
    () => false,
  );
}

const langgananGulir = (ubah: () => void) => {
  window.addEventListener("scroll", ubah, { passive: true });
  window.addEventListener("resize", ubah);
  return () => {
    window.removeEventListener("scroll", ubah);
    window.removeEventListener("resize", ubah);
  };
};

/** Layar keberapa yang sedang dilihat, dihitung dari atas halaman (0, 1, 2, ...). */
export function useLayarKe(): number {
  return useSyncExternalStore(
    langgananGulir,
    () => Math.round(window.scrollY / window.innerHeight),
    () => 0,
  );
}

/** Bagian halaman depan yang sedang dilihat (dibulatkan). */
export function useAdeganKe(): number {
  return useSyncExternalStore(
    langgananGulir,
    () => {
      const b = document.querySelectorAll<HTMLElement>("[data-adegan]");
      const y = window.scrollY + window.innerHeight / 2;
      let n = 0;
      b.forEach((e, i) => {
        if (e.offsetTop <= y) n = i;
      });
      return n;
    },
    () => 0,
  );
}

let adaWebGL: boolean | undefined;

/** true bila browser ini mampu menampilkan 3D (WebGL). */
export function useWebGL(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => {
      if (adaWebGL === undefined) {
        try {
          const gl = document.createElement("canvas").getContext("webgl2");
          adaWebGL = gl !== null;
          gl?.getExtension("WEBGL_lose_context")?.loseContext();
        } catch {
          adaWebGL = false;
        }
      }
      return adaWebGL;
    },
    () => true,
  );
}
