"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { galleryImages } from "@/data/gallery";
import { asset } from "@/lib/asset";

export default function Galeri() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [n, setN] = useState(0);
  const geser = (d: number) => setN((x) => (x + d + galleryImages.length) % galleryImages.length);
  const alt = (i: number) => `Kegiatan MBKM di Kantor Pos Besar Yogyakarta, foto ${i + 1} dari ${galleryImages.length}`;

  return (
    <>
      <div className="columns-2 lg:columns-3 gap-3 sm:gap-5">
        {galleryImages.map((src, i) => (
          <button
            key={src}
            type="button"
            className="block w-full mb-3 sm:mb-5 overflow-hidden rounded-lg cursor-zoom-in"
            onClick={() => {
              setN(i);
              dialog.current?.showModal();
            }}
          >
            <Image src={asset(src)} alt={alt(i)} width={800} height={600} className="w-full h-auto" />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label="Foto"
        className="m-auto bg-transparent backdrop:bg-tinta/90 max-w-[94vw]"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") geser(1);
          if (e.key === "ArrowLeft") geser(-1);
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset(galleryImages[n])} alt={alt(n)} className="max-h-[80vh] max-w-full mx-auto rounded-lg" />
        <div className="mt-4 flex justify-center gap-3">
          <button type="button" className="tombol tombol-polos" onClick={() => geser(-1)}>
            Sebelumnya
          </button>
          <button type="button" className="tombol tombol-polos" onClick={() => geser(1)}>
            Berikutnya
          </button>
          <button type="button" className="tombol" onClick={() => dialog.current?.close()}>
            Tutup
          </button>
        </div>
      </dialog>
    </>
  );
}
