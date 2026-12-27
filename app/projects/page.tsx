import type { Metadata } from "next";
import Lembar from "@/components/Lembar";
import ProjectCard from "@/components/ProjectCard";
import { projects } from "@/data/projects";

export const metadata: Metadata = { title: "Proyek", description: "Proyek sains data, machine learning, dan web." };

export default function ProjectsPage() {
  return (
    <Lembar judul="Proyek" teks="Penelitian, model machine learning, dan aplikasi yang saya kerjakan sendiri maupun bersama tim.">
      <div className="grid lg:grid-cols-2 gap-x-12 gap-y-16 lg:gap-y-20">
        {projects
          .filter((p) => p.tampil)
          .map((p, i) => (
            <ProjectCard key={p.id} project={p} lebar={i === 0} />
          ))}
      </div>
    </Lembar>
  );
}
