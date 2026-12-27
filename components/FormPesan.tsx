"use client";

import { useState, type FormEvent } from "react";
import { profile } from "@/data/profile";

const KOLOM = "mt-2 w-full rounded-lg border border-[#8fa6b3] bg-white px-4 py-3 text-base focus:outline-none focus:border-pos focus:ring-2 focus:ring-pos/25";

/** Situs ini statis, jadi pesan dikirim lewat aplikasi email pengunjung. */
export default function FormPesan() {
  const [dibuka, setDibuka] = useState(false);
  const kirim = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const subjek = encodeURIComponent(`Pesan dari ${d.get("nama")}`);
    const isi = encodeURIComponent(`${d.get("pesan")}\n\n${d.get("nama")}`);
    window.location.href = `mailto:${profile.socials.email}?subject=${subjek}&body=${isi}`;
    setDibuka(true);
  };
  return (
    <form onSubmit={kirim} className="space-y-6 max-w-[600px]">
      <h2 className="text-2xl font-bold tracking-tight">Tulis pesan</h2>
      <div>
        <label htmlFor="nama" className="font-semibold">Nama</label>
        <input id="nama" name="nama" required autoComplete="name" className={KOLOM} />
      </div>
      <div>
        <label htmlFor="pesan" className="font-semibold">Pesan</label>
        <textarea id="pesan" name="pesan" required rows={6} className={KOLOM} />
      </div>
      <button type="submit" className="tombol">Buka di aplikasi email</button>
      <p role="status" className="text-abu min-h-6">
        {dibuka && `Tekan kirim di aplikasi email Anda. Kalau aplikasinya tidak terbuka, kirim langsung ke ${profile.socials.email}.`}
      </p>
    </form>
  );
}
