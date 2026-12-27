import Link from "next/link";
import ProjectCard from "@/components/ProjectCard";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";

export default function Home() {
  const pilihan = projects.filter((p) => p.tampil && p.featured);
  return (
    <>
      <div className="relative h-svh min-h-[640px]">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8 h-full pt-[92px] lg:pt-0 lg:flex lg:items-center">
          <div className="max-w-[430px]">
            <h1 className="judul text-[2.6rem] sm:text-6xl xl:text-[4.1rem]">{profile.fullName}</h1>
            <p className="mt-4 lg:mt-6 text-[17px] sm:text-xl leading-relaxed">{profile.title}</p>
            <div className="mt-6 lg:mt-8 flex flex-wrap gap-3 pointer-events-auto w-fit">
              <Link href="/projects" className="tombol">
                Lihat proyek
              </Link>
              <Link href="/contact" className="tombol tombol-polos">
                Hubungi saya
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className="relative z-10 bg-white pointer-events-auto">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8 py-16 lg:py-24">
          <p className="judul !leading-[1.2] text-2xl sm:text-4xl max-w-[24ch] mb-14 lg:mb-20">{profile.tagline}</p>
          <div className="grid lg:grid-cols-2 gap-x-12 gap-y-16 lg:gap-y-20">
            {pilihan.map((p, i) => (
              <ProjectCard key={p.id} project={p} lebar={i === 0} />
            ))}
          </div>
          <Link href="/projects" className="tautan inline-block mt-16 text-lg">
            Semua proyek
          </Link>
        </div>
      </div>
    </>
  );
}
