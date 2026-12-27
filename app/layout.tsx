import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Panggung from "@/components/meja/Panggung";
import { profile } from "@/data/profile";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://ichlasulamalalulilhaq.github.io"),
  title: {
    default: `${profile.fullName}, ${profile.title}`,
    template: `%s | ${profile.fullName}`,
  },
  description: profile.tagline,
  openGraph: { images: ["/Portfolio/images/ruang/bagikan.jpg"], locale: "id_ID", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className="relative min-h-svh flex flex-col">
        <Panggung />
        <Navbar />
        <main className="relative flex-1 pointer-events-none">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
