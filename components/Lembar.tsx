/** Kerangka halaman dalam: benda 3D di atas, lalu judul dan isi di lembar putih. */
export default function Lembar({ judul, teks, children }: { judul: string; teks: string; children: React.ReactNode }) {
  return (
    <>
      <div className="h-[62svh]" />
      <div className="lembar relative z-10 bg-white pointer-events-auto">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8 pt-12 pb-20 lg:pt-16 lg:pb-28">
          <h1 className="judul text-5xl sm:text-7xl">{judul}</h1>
          <p className="mt-4 mb-14 lg:mb-20 text-lg sm:text-xl text-abu leading-relaxed max-w-[46ch]">{teks}</p>
          {children}
        </div>
      </div>
    </>
  );
}
