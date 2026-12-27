<div align="center">

# Portfolio Ichlasul Amal Al Ulil Haq

Website pribadi berisi profil, proyek, dan dokumentasi kegiatan.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

[**Buka situs →**](https://ichlasulamalalulilhaq.github.io/Portfolio/)

<img src="docs/preview.png" alt="Halaman utama portfolio" width="90%">

</div>

## Halaman

| Halaman | Isi |
|---|---|
| Home | Perkenalan singkat, tautan sosial, dan jaringan 3D interaktif |
| About | Biografi, keahlian, dan linimasa |
| Projects | Daftar proyek dengan tautan demo dan kode |
| Gallery | Dokumentasi Hibah MBKM di Kantor Pos Besar Yogyakarta |
| Contact | Informasi kontak |

## Menjalankan

Membutuhkan Node.js 20 atau lebih baru.

```bash
git clone https://github.com/ichlasulamalalulilhaq/Portfolio.git
cd Portfolio
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Mengubah isi

| Yang diubah | File |
|---|---|
| Nama, bio, keahlian, linimasa, kontak | `data/profile.ts` |
| Daftar proyek | `data/projects.ts` |
| Data jaringan 3D | `data/jaringan.json` |
| Foto galeri | `data/gallery.ts` dan `public/images/gallery/` |

## Struktur

```
├── app/           halaman (Next.js App Router)
├── components/    komponen antarmuka dan animasi latar
├── data/          isi situs
├── lib/           fungsi bantu
└── public/        gambar
```

## Deployment

Setiap push ke `main` otomatis di-build dan diterbitkan ke GitHub Pages lewat [GitHub Actions](.github/workflows/deploy.yml).

Situs berjalan di subfolder `/Portfolio`. Jika nama repositori diganti atau memakai domain sendiri, sesuaikan `basePath` di `next.config.ts`.
