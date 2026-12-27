/** Kerangka halaman dalam: judul di depan benda 3D, lalu isi di atas lembar putih. */
export default function Lembar({ judul, teks, children }: { judul: string; teks: string; children: React.ReactNode }) {
  return (
    <>
      <div className="relative h-[max(58svh,380px)]">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8 h-full pt-[92px] lg:pt-0 lg:flex lg:items-center">
          <div className="max-w-[520px] lg:pt-10">
            <h1 className="judul text-[2.6rem] sm:text-6xl">{judul}</h1>
            <p className="mt-3 lg:mt-5 text-[17px] sm:text-xl leading-relaxed max-w-[38ch] lg:max-w-[27ch]">{teks}</p>
          </div>
        </div>
      </div>
      <div className="lembar relative z-10 bg-white pointer-events-auto">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8 py-16 lg:py-24">{children}</div>
      </div>
    </>
  );
}
