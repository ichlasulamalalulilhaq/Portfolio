import { profile } from "@/data/profile";

const TAUTAN = [
  ["GitHub", profile.socials.github],
  ["LinkedIn", profile.socials.linkedin],
  ["Instagram", profile.socials.instagram],
  ["Email", `mailto:${profile.socials.email}`],
];

export default function Footer() {
  return (
    <footer className="relative z-10 bg-tinta text-white">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8 py-10 flex flex-col sm:flex-row gap-6 sm:items-center justify-between">
        <p className="font-semibold">{profile.fullName}</p>
        <ul className="flex flex-wrap gap-x-7 gap-y-2">
          {TAUTAN.map(([nama, href]) => (
            <li key={nama}>
              <a href={href} className="inline-block py-1 font-medium text-white/85 hover:text-white hover:underline underline-offset-4" {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {nama}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
