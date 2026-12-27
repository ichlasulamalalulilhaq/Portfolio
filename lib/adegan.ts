/** Urutan bagian halaman depan. Warna dinding berganti halus mengikuti guliran. */
export const ADEGAN = [
  { id: "awal", nama: "Awal", warna: "#b7dbf8" },
  { id: "data", nama: "Data", warna: "#bde8d6" },
  { id: "model", nama: "Model", warna: "#ffd6bd" },
  { id: "riset", nama: "Riset", warna: "#d9d5f8" },
  { id: "proyek", nama: "Proyek", warna: "#ffdf8c" },
  { id: "tentang", nama: "Tentang", warna: "#ffccc4" },
  { id: "kontak", nama: "Kontak", warna: "#b7dbf8" },
] as const;

/** Bidikan kamera dan warna untuk halaman selain halaman depan. */
export const HALAMAN: Record<string, { henti: number; warna: string }> = {
  "/projects": { henti: 4, warna: "#ffdf8c" },
  "/about": { henti: 5, warna: "#ffccc4" },
  "/gallery": { henti: 7, warna: "#d9d5f8" },
  "/contact": { henti: 6, warna: "#b7dbf8" },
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
