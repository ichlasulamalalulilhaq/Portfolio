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

## Cara kerjanya

Halaman depan adalah meja kerja 3D. Setiap benda membuka satu halaman, dan kamera terbang ke benda itu saat halamannya dibuka.

| Benda | Membuka |
|---|---|
| Laptop | Proyek |
| Bingkai foto | Tentang |
| Kamera | Galeri |
| Kotak pos | Kontak |
| Tanaman tomat | Proyek deteksi penyakit tomat |
| Buku dan koin | Proyek SPK kredit mikro |

Semua benda dimodelkan langsung dengan kode Three.js, tanpa file model dari luar. Browser yang tidak mendukung WebGL mendapat gambar diam.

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
| Nama, bio, keahlian, perjalanan, kontak | `data/profile.ts` |
| Daftar proyek (`tampil: true` untuk memunculkan) | `data/projects.ts` |
| Foto galeri | `data/gallery.ts` dan `public/images/gallery/` |
| Benda dan kamera 3D | `components/meja/` |

## Deployment

Setiap push ke `main` otomatis di-build dan diterbitkan ke GitHub Pages lewat [GitHub Actions](.github/workflows/deploy.yml).

Situs berjalan di subfolder `/Portfolio`. Jika nama repositori diganti atau memakai domain sendiri, sesuaikan `basePath` di `next.config.ts`.
