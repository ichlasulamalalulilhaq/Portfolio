import Link from "next/link";
import { PilihLaju, PilihTahun } from "@/components/Kendali";
import Titik from "@/components/Titik";
import { profile } from "@/data/profile";
import hujan from "@/data/hujan.json";
import { projects } from "@/data/projects";

function Adegan({ id, judul, teks, atur, children }: { id: string; judul: string; teks: string; atur?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section id={id} data-adegan className="h-[150svh]">
      <div className="sticky top-0 h-svh flex items-end lg:items-center pb-7 lg:pb-0 lg:pt-[68px]">
        <div className="w-full lg:mx-auto lg:max-w-[1240px] px-5 sm:px-8">
          <div className="lg:w-[440px] pointer-events-auto">
            <h2 data-muncul className="judul text-[2.1rem] sm:text-5xl lg:text-[3.5rem]">
              {judul}
            </h2>
            <p data-muncul className="mt-3 lg:mt-5 text-[17px] lg:text-lg leading-relaxed">
              {teks}
            </p>
            {atur && (
              <div data-muncul className="mt-5 lg:mt-7">
                {atur}
              </div>
            )}
            {children && (
              <div data-muncul className="mt-5 lg:mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                {children}
              </div>
            )}
          </div>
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
      <Titik />
      <section id="awal" data-adegan className="h-svh">
        <h1 className="sr-only">{profile.fullName}</h1>
        <div className="h-full flex items-end pb-7 lg:pb-10 px-5 sm:px-8">
          <div className="w-full lg:mx-auto lg:max-w-[1176px] lg:flex lg:items-end lg:justify-between lg:gap-12 pointer-events-auto">
            <div>
              <p data-muncul className="judul text-2xl lg:text-[2rem]">
                {profile.title}
              </p>
              <p data-muncul className="mt-2 text-[17px] lg:text-lg leading-relaxed max-w-[56ch]">
                {profile.tagline}
              </p>
            </div>
            <div data-muncul className="mt-5 lg:mt-0 flex gap-3 shrink-0">
              <Link href="/projects" className="tombol max-sm:flex-1">
                Lihat proyek
              </Link>
              <a href="#data" aria-label="Lanjut ke bawah" className="tombol tombol-polos !px-0 w-12 shrink-0">
                <svg viewBox="0 0 24 24" className="turun w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 5v14M6 13l6 6 6-6" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </section>

      <Adegan
        id="data"
        judul="Semua bermula dari data"
        teks={`Tiap batang adalah hujan satu bulan di Jakarta. Dari ${hujan.hari.toLocaleString("id-ID")} hari data cuaca ini, model saya memprediksi kondisi harian dengan akurasi validasi 92,3%.`}
        atur={<PilihTahun />}
      >
        <Link href="/projects#cuaca" className="tautan">
          Proyek prediksi cuaca
        </Link>
      </Adegan>
      <Adegan
        id="model"
        judul="Lalu model belajar darinya"
        teks="Bola ini mencari titik terendah, yaitu kesalahan paling kecil. Coba ubah laju belajarnya: terlalu kecil jadi lambat, terlalu besar malah meloncat-loncat."
        atur={<PilihLaju />}
      />
      <Adegan id="riset" judul="Siapa yang memakai penelitian AI?" teks="Saya dan tim memetakan 236.045 paper AI beserta 5,58 juta sitasinya, untuk melihat pengaruhnya di luar bidang AI.">
        <a href={paper.liveUrl} {...luar} className="tombol">
          Buka dashboard
        </a>
        <a href={paper.githubUrl} {...luar} className="tautan">
          Lihat kode
        </a>
      </Adegan>
      <Adegan id="proyek" judul={`${jumlah} proyek dalam satu rak`} teks="Dari pendeteksi penyakit tomat sampai aplikasi antar jemput mahasiswa. Pencet salah satu benda untuk membukanya.">
        <Link href="/projects" className="tombol">
          Semua proyek
        </Link>
      </Adegan>
      <Adegan id="tentang" judul="Halo, saya Ichlasul" teks={profile.bio[1]}>
        <Link href="/about" className="tombol">
          Tentang saya
        </Link>
        <Link href="/gallery" className="tautan">
          Galeri foto
        </Link>
      </Adegan>
      <Adegan id="kontak" judul="Kirim saya surat" teks="Punya pertanyaan, ide, atau tawaran kerja sama? Saya senang mendengarnya.">
        <Link href="/contact" className="tombol">
          Hubungi saya
        </Link>
      </Adegan>
    </>
  );
}
