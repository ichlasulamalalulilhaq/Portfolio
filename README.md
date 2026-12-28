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

Halaman depan adalah satu ruang kerja 3D yang bercerita urut: data, model, riset, proyek. Kamera melayang menyusuri ruangan saat halaman digulir, dan warna ruangan berganti di tiap bagian.

| Bagian | Isi |
|---|---|
| Data | Diagram 3D curah hujan Jakarta per bulan, 2020 sampai 2024, bisa disaring per tahun |
| Model | Simulasi gradient descent yang laju belajarnya bisa diubah |
| Riset | Peta jaringan sitasi paper AI |
| Proyek | Rak berisi satu benda untuk tiap proyek |

Benda-bendanya bisa dipencet untuk membuka halaman. Semua benda dimodelkan sendiri dengan kode, tanpa file model dari luar. Browser tanpa WebGL mendapat gambar diam.

### Cahaya

Cahaya dan bayangan ruangan dihitung lebih dulu dengan Blender Cycles, lalu disimpan sebagai peta cahaya di `public/3d`. Di browser, ruangan tinggal ditempeli peta itu, jadi terlihat halus tetapi tetap ringan. Kode modelnya ada di `studio/`, dan cara menghitung ulang cahayanya ada di [studio/README.md](studio/README.md).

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
| Urutan bagian dan warna ruangan | `lib/adegan.ts` |
| Kamera, bahan, dan benda bergerak | `components/meja/` |
| Model benda dan pembuatan cahaya | `studio/` |

## Deployment

Setiap push ke `main` otomatis di-build dan diterbitkan ke GitHub Pages lewat [GitHub Actions](.github/workflows/deploy.yml).

Situs berjalan di subfolder `/Portfolio`. Jika nama repositori diganti atau memakai domain sendiri, sesuaikan `basePath` di `next.config.ts`.
