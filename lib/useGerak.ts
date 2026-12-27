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
  return () => window.removeEventListener("scroll", ubah);
};

/** true selama layar pertama masih terlihat. */
export function useLayarPertama(): boolean {
  return useSyncExternalStore(
    langgananGulir,
    () => window.scrollY < window.innerHeight * 0.95,
    () => true,
  );
}
