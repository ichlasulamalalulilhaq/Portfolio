/** Urutan bagian halaman depan. Warna dinding berganti halus mengikuti guliran. */
export const ADEGAN = [
  { id: "awal", nama: "Awal", warna: "#abc8ff" },
  { id: "data", nama: "Data", warna: "#c3d8ff" },
  { id: "model", nama: "Model", warna: "#dfe8fd" },
  { id: "riset", nama: "Riset", warna: "#ffe9dc" },
  { id: "proyek", nama: "Proyek", warna: "#ffd5c2" },
  { id: "tentang", nama: "Tentang", warna: "#ffe1d0" },
  { id: "kontak", nama: "Kontak", warna: "#abc8ff" },
] as const;

/** Bidikan kamera dan warna untuk halaman selain halaman depan. */
export const HALAMAN: Record<string, { henti: number; warna: string }> = {
  "/projects": { henti: 4, warna: "#ffd5c2" },
  "/about": { henti: 5, warna: "#ffe1d0" },
  "/gallery": { henti: 7, warna: "#c3d8ff" },
  "/contact": { henti: 6, warna: "#abc8ff" },
};

export const rapikan = (jalur: string) => {
  const j = jalur.replace(/\/$/, "") || "/";
  return j in HALAMAN ? j : "/";
};

/**
 * Keadaan guliran yang dibaca kamera setiap frame, tanpa memicu render ulang React.
 * s: bagian ke berapa (0..6, pecahan saat berpindah). diam: kemajuan 0..1 selama teks bagian itu menetap.
 */
export const guliran = { s: 0, diam: 0.5, warna: ADEGAN[0].warna as string };

export const halus = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const pecah = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const campur = (a: string, b: string, t: number) => {
  const [x, y] = [pecah(a), pecah(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
};
