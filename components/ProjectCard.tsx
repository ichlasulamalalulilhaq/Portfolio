import Image from "next/image";
import type { Project } from "@/data/projects";
import HasilProyek from "@/components/HasilProyek";
import { asset } from "@/lib/asset";

export default function ProjectCard({ project: p, lebar = false, balik = false }: { project: Project; lebar?: boolean; balik?: boolean }) {
  const luar = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <article id={p.id} className={`kartu scroll-mt-28 ${lebar ? `lg:col-span-2 lg:grid lg:gap-16 lg:items-center ${balik ? "lg:grid-cols-[1fr_1.45fr]" : "lg:grid-cols-[1.45fr_1fr]"}` : ""}`}>
      {p.gambar && (
        <div className={`overflow-hidden rounded-2xl bg-langit ${balik ? "lg:order-2" : ""}`}>
          <Image src={asset(p.gambar)} alt="" width={1200} height={750} className="w-full h-auto" />
        </div>
      )}
      <div className={lebar ? "mt-6 lg:mt-0" : "mt-6"}>
        <h2 className={`font-bold tracking-tight leading-tight ${lebar ? "text-3xl lg:text-4xl" : "text-2xl"}`}>{p.title}</h2>
        <p className="mt-3 text-abu leading-relaxed max-w-[60ch]">{p.description}</p>
        <p className="mt-3 text-[15px] font-medium">{p.tech.join(", ")}</p>
        {p.tim && <p className="mt-1 text-[15px] text-abu">Dikerjakan bersama tim</p>}
        {(p.liveUrl || p.githubUrl) && (
        <p className="mt-4 flex flex-wrap gap-x-7 gap-y-2">
          {p.liveUrl && (
            <a href={p.liveUrl} {...luar} className="tautan">
              {p.id === "paper" ? "Buka dashboard" : "Buka situs"}
            </a>
          )}
          {p.githubUrl && (
            <a href={p.githubUrl} {...luar} className="tautan">
              Lihat kode
            </a>
          )}
        </p>
        )}
        {p.hasil && <HasilProyek hasil={p.hasil} />}
      </div>
    </article>
  );
}
