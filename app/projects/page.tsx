import type { Metadata } from "next";
import Lembar from "@/components/Lembar";
import ProjectCard from "@/components/ProjectCard";
import { projects } from "@/data/projects";

export const metadata: Metadata = { title: "Proyek", description: "Proyek sains data, machine learning, dan web." };

// Proyek yang punya angka hasil tampil lebar, sisanya berdampingan.
const tampil = projects.filter((p) => p.tampil);
const berhasil = tampil.filter((p) => p.hasil);
const lainnya = tampil.filter((p) => !p.hasil);

export default function ProjectsPage() {
  return (
    <Lembar judul="Proyek" teks="Penelitian, model machine learning, dan aplikasi yang saya kerjakan sendiri maupun bersama tim.">
      <div className="grid lg:grid-cols-2 gap-x-12 gap-y-16 lg:gap-y-28">
        {berhasil.map((p, i) => (
          <ProjectCard key={p.id} project={p} lebar balik={i % 2 === 1} />
        ))}
        {lainnya.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
    </Lembar>
  );
}
