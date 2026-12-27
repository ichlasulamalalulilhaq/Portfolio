import type { Hasil } from "@/data/projects";

const angka = (v: number, h: Hasil) => (h.persen ? `${(v * 100).toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%` : v.toLocaleString("id-ID", { minimumFractionDigits: h.desimal ?? 2, maximumFractionDigits: h.desimal ?? 2 }));

/** Diagram batang kecil berisi hasil asli proyek. Nilainya selalu tertulis, jadi tidak bergantung pada warna. */
export default function HasilProyek({ hasil }: { hasil: Hasil }) {
  const besar = Math.max(...hasil.baris.map((b) => b[1]));
  return (
    <figure className="mt-6 border-t border-garis pt-5">
      <figcaption className="font-semibold text-[15px] mb-3">{hasil.judul}</figcaption>
      <table className="w-full text-[15px]">
        <tbody>
          {hasil.baris.map(([nama, v]) => (
            <tr key={nama}>
              <th scope="row" className="py-1 pr-3 text-left font-normal text-abu w-[1%] whitespace-nowrap max-sm:whitespace-normal max-sm:w-[38%]">
                {nama}
              </th>
              <td className="py-1 w-full">
                <span className="block h-3 rounded-r-[4px] bg-biru" style={{ width: `${(v / (hasil.penuh ? 1 : besar)) * 100}%` }} />
              </td>
              <td className="py-1 pl-3 text-right font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
                {angka(v, hasil)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
