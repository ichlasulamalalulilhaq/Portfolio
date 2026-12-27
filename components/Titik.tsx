import { ADEGAN } from "@/lib/adegan";

/** Penunjuk bagian halaman depan, khusus layar lebar. */
export default function Titik() {
  return (
    <nav aria-label="Bagian halaman" className="hidden lg:block fixed right-6 top-1/2 -translate-y-1/2 z-20 pointer-events-auto">
      {ADEGAN.map((a) => (
        <a key={a.id} href={`#${a.id}`} data-titik className="titik">
          <span>{a.nama}</span>
          <i />
        </a>
      ))}
    </nav>
  );
}
