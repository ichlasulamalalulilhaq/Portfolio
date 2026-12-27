import type { Metadata } from "next";
import Lembar from "@/components/Lembar";
import Galeri from "@/components/Galeri";

export const metadata: Metadata = { title: "Galeri", description: "Dokumentasi program MBKM di Kantor Pos Besar Yogyakarta." };

export default function GalleryPage() {
  return (
    <Lembar judul="Galeri" teks="Momen bersama tim selama program MBKM di Kantor Pos Besar Yogyakarta.">
      <Galeri />
    </Lembar>
  );
}
