import type { Metadata } from "next";
import Lembar from "@/components/Lembar";
import FormPesan from "@/components/FormPesan";
import { profile } from "@/data/profile";

export const metadata: Metadata = { title: "Kontak", description: `Hubungi ${profile.fullName}.` };

const TEMPAT = [
  ["LinkedIn", profile.socials.linkedin],
  ["GitHub", profile.socials.github],
  ["Instagram", profile.socials.instagram],
];

export default function ContactPage() {
  return (
    <Lembar judul="Kontak" teks="Punya pertanyaan, ide, atau tawaran kerja sama? Kirim saya pesan.">
      <div className="grid lg:grid-cols-[1.3fr_1fr] gap-16">
        <FormPesan />
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Kontak langsung</h2>
          <p className="mt-4">
            <a href={`mailto:${profile.socials.email}`} className="tautan text-lg break-all">
              {profile.socials.email}
            </a>
          </p>
          <ul className="mt-8">
            {TEMPAT.map(([nama, href]) => (
              <li key={nama} className="border-t border-garis">
                <a href={href} target="_blank" rel="noopener noreferrer" className="block py-4 text-lg font-semibold hover:text-pos">
                  {nama}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Lembar>
  );
}
