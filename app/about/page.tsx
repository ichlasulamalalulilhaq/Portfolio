import type { Metadata } from "next";
import Lembar from "@/components/Lembar";
import { profile } from "@/data/profile";

export const metadata: Metadata = { title: "Tentang", description: profile.bio[0] };

export default function AboutPage() {
  return (
    <Lembar judul="Tentang saya" teks={profile.title}>
      <div className="max-w-[68ch] space-y-5 text-lg leading-relaxed">
        {profile.bio.map((b) => (
          <p key={b}>{b}</p>
        ))}
      </div>

      <h2 className="judul text-3xl sm:text-4xl mt-20 lg:mt-28 mb-8">Perjalanan</h2>
      <ol>
        {profile.timeline.map((t) => (
          <li key={t.title} className="grid sm:grid-cols-[190px_1fr] gap-x-8 gap-y-1 py-6 border-t border-garis">
            <p className="font-semibold text-pos">{t.year}</p>
            <div>
              <h3 className="text-xl font-bold tracking-tight">{t.title}</h3>
              <p className="mt-2 text-abu leading-relaxed max-w-[64ch]">{t.description}</p>
            </div>
          </li>
        ))}
      </ol>

      <h2 className="judul text-3xl sm:text-4xl mt-20 lg:mt-28 mb-8">Keahlian</h2>
      <dl className="grid sm:grid-cols-2 gap-x-12 gap-y-9">
        {profile.skills.map((s) => (
          <div key={s.category}>
            <dt className="text-xl font-bold tracking-tight">{s.category}</dt>
            <dd className="mt-2 text-abu leading-relaxed">{s.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </Lembar>
  );
}
