"use client";

import hujan from "@/data/hujan.json";
import { lajuBelajar, latihan, tahunHujan, type Laju } from "@/lib/simpan";

/** Memilih tahun yang disorot pada diagram hujan 3D. */
export function PilihTahun() {
  const t = tahunHujan.useNilai();
  return (
    <div className="pilihan" role="group" aria-label="Tahun">
      {[null, ...hujan.tahun].map((x) => (
        <button key={x ?? "semua"} type="button" aria-pressed={t === x} onClick={() => tahunHujan.tulis(x)}>
          {x ?? "Semua"}
        </button>
      ))}
    </div>
  );
}

const LAJU: [Laju, string][] = [["kecil", "Kecil"], ["pas", "Pas"], ["besar", "Terlalu besar"]];

/** Mengatur laju belajar bola pada permukaan kesalahan, dan membacakan hasilnya. */
export function PilihLaju() {
  const l = lajuBelajar.useNilai();
  const { langkah, rugi } = latihan.useNilai();
  return (
    <div>
      <div className="pilihan" role="group" aria-label="Laju belajar">
        {LAJU.map(([k, nama]) => (
          <button key={k} type="button" aria-pressed={l === k} onClick={() => lajuBelajar.tulis(k)}>
            {nama}
          </button>
        ))}
      </div>
      <p className="mt-4 text-[17px]" style={{ fontVariantNumeric: "tabular-nums" }}>
        Kesalahan <strong>{rugi.toFixed(2).replace(".", ",")}</strong> setelah <strong>{langkah}</strong> langkah
      </p>
    </div>
  );
}
