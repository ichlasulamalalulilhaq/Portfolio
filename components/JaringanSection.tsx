"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { asset } from "@/lib/asset";
import { useWebGL } from "@/lib/useGerak";
import data from "@/data/jaringan.json";

const Kanvas = dynamic(() => import("./JaringanKanvas"), { ssr: false });

const REPO =
  "https://github.com/ichlasulamalalulilhaq/paper-artificial-intelligence-paling-berpengaruh-lintas-bidang-akademik";
const WARNA = ["#8b7dff", "#3fd0c0", "#ffb454"];

export default function JaringanSection() {
  const wadah = useRef<HTMLDivElement>(null);
  const [terlihat, setTerlihat] = useState(false);
  const webgl = useWebGL();
  const [dimuat, setDimuat] = useState(false);

  useEffect(() => {
    // Kanvas 3D baru dimuat saat didekati, dan berhenti saat tidak terlihat.
    const io = new IntersectionObserver(
      ([e]) => {
        setTerlihat(e.isIntersecting);
        if (e.isIntersecting) setDimuat(true);
      },
      { rootMargin: "150px" },
    );
    if (wadah.current) io.observe(wadah.current);
    return () => io.disconnect();
  }, []);

  return (
    <section id="jaringan" className="relative z-10 bg-[#0a0c15] border-y border-white/10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 pt-28 pb-10 lg:py-14 grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-8 items-center">
        <div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight mb-5">
            Siapa saja yang memakai penelitian AI?
          </h2>
          <p className="text-white/70 leading-relaxed mb-6">
            Setiap bola adalah satu dari 257 subbidang ilmu yang mengutip paper AI. Dua subbidang terhubung bila
            mengutip paper yang sama, dan yang lebih besar lebih berpengaruh di dalam jaringan.
          </p>
          <ul className="space-y-2 mb-6">
            {data.kelompok.map((k, i) => (
              <li key={k} className="flex items-center gap-3 text-sm text-white/80">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ background: WARNA[i] }} />
                <span>
                  {k} <span className="text-white/50">({data.simpul.filter((s) => s[2] === i).length})</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-white/60 mb-7">
            {webgl
              ? "Geser untuk memutar. Sentuh satu bola untuk melihat namanya."
              : "Browser ini tidak mendukung tampilan 3D, jadi yang terlihat adalah gambar diamnya."}
          </p>
          <a href={REPO} target="_blank" rel="noopener noreferrer" className="btn-secondary inline-flex">
            Baca penelitiannya
          </a>
        </div>
        <div ref={wadah} className="kanvas-3d relative h-[440px] sm:h-[560px] lg:h-[720px] -mx-6 lg:mx-0 cursor-grab active:cursor-grabbing">
          {webgl ? (
            dimuat && <Kanvas aktif={terlihat} />
          ) : (
            <Image
              src={asset("/images/jaringan-3d.webp")}
              alt="Jaringan 257 subbidang ilmu yang mengutip paper AI"
              fill
              className="object-contain"
            />
          )}
        </div>
      </div>
    </section>
  );
}
