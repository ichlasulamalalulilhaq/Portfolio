import Link from "next/link";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";

function Henti({ id, judul, teks, children }: { id: string; judul: string; teks: string; children: React.ReactNode }) {
  return (
    <section id={id} className="h-svh flex items-end lg:items-center px-4 pb-4 lg:p-0 lg:pt-[68px]">
      <div className="w-full lg:mx-auto lg:max-w-[1240px] lg:px-8">
        <div className="panel w-full lg:w-[430px] p-6 sm:p-8 lg:p-10">
          <h2 className="judul text-3xl lg:text-[2.7rem]">{judul}</h2>
          <p className="mt-4 text-abu text-[17px] leading-relaxed">{teks}</p>
          <div className="mt-6 lg:mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">{children}</div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const paper = projects.find((p) => p.id === "paper")!;
  const jumlah = projects.filter((p) => p.tampil).length;
  const luar = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <>
      <section className="h-svh flex flex-col justify-end">
        <h1 className="sr-only">{profile.fullName}</h1>
        <div className="mx-4 mb-4 lg:mx-8 lg:mb-8">
          <div className="panel lg:mx-auto lg:max-w-[1176px] p-6 lg:px-9 lg:py-7 lg:flex lg:items-center lg:justify-between lg:gap-10">
            <div>
              <p className="font-bold text-lg lg:text-xl tracking-tight">{profile.title}</p>
              <p className="mt-1.5 text-abu leading-relaxed max-w-[62ch]">{profile.tagline}</p>
            </div>
            <div className="mt-5 lg:mt-0 flex gap-3 shrink-0">
              <Link href="/projects" className="tombol max-sm:flex-1">
                Lihat proyek
              </Link>
              <a href="#paper" aria-label="Lanjut ke bawah" className="tombol tombol-polos !bg-langit-muda !px-0 w-12 shrink-0">
                <svg viewBox="0 0 24 24" className="turun w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 5v14M6 13l6 6 6-6" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </section>

      <Henti id="paper" judul="Siapa yang memakai penelitian AI?" teks="Saya dan tim memetakan 236.045 paper AI beserta 5,58 juta sitasinya, untuk melihat pengaruhnya di luar bidang AI.">
        <a href={paper.liveUrl} {...luar} className="tombol">
          Buka dashboard
        </a>
        <a href={paper.githubUrl} {...luar} className="tautan">
          Lihat kode
        </a>
      </Henti>
      <Henti id="proyek" judul={`${jumlah} proyek dalam satu rak`} teks="Dari pendeteksi penyakit tomat sampai aplikasi antar jemput mahasiswa. Pencet salah satu benda untuk membukanya.">
        <Link href="/projects" className="tombol">
          Semua proyek
        </Link>
      </Henti>
      <Henti id="tentang" judul="Halo, saya Ichlasul" teks={profile.bio[1]}>
        <Link href="/about" className="tombol">
          Tentang saya
        </Link>
      </Henti>
      <Henti id="galeri" judul="Magang di Kantor Pos" teks="Foto bersama tim selama program MBKM di Kantor Pos Besar Yogyakarta.">
        <Link href="/gallery" className="tombol">
          Buka galeri
        </Link>
      </Henti>
      <Henti id="kontak" judul="Kirim saya surat" teks="Punya pertanyaan, ide, atau tawaran kerja sama? Saya senang mendengarnya.">
        <Link href="/contact" className="tombol">
          Hubungi saya
        </Link>
      </Henti>
    </>
  );
}
