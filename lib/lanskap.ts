import type { Laju } from "./simpan";

const g = (x: number, y: number, a: number, b: number, s: number) => Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (2 * s * s));

/** Permukaan kesalahan dengan satu titik terendah utama dan satu lembah jebakan. */
export const rugi = (x: number, y: number) =>
  0.52 + 0.42 * (x * x + 0.85 * y * y) - 0.55 * g(x, y, 0.38, 0.3, 0.3) - 0.2 * g(x, y, -0.55, -0.45, 0.24) + 0.22 * g(x, y, -0.12, 0.05, 0.28);

const H = 1e-3;
export const turunan = (x: number, y: number) => [(rugi(x + H, y) - rugi(x - H, y)) / (2 * H), (rugi(x, y + H) - rugi(x, y - H)) / (2 * H)] as const;

export const LAJU: Record<Laju, number> = { kecil: 0.018, pas: 0.085, besar: 0.62 };

/** Satu langkah gradient descent, dijaga tetap di atas permukaan. */
export function langkah(x: number, y: number, laju: number): [number, number] {
  const [a, b] = turunan(x, y);
  const j = (v: number) => Math.max(-0.96, Math.min(0.96, v));
  return [j(x - laju * a), j(y - laju * b)];
}
