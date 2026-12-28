# Studio

Sumber model 3D ruangan. Folder ini tidak ikut terkirim ke pengunjung; yang dipakai situs hanya hasilnya di `public/3d` dan `data/ruang.json`.

Setelah mengubah model, warna, atau letak benda, cahayanya perlu dihitung ulang:

1. Buat rute sementara `app/studio/page.tsx` yang menampilkan `studio/Ekspor.tsx`, jalankan `npm run dev`, lalu buka `/studio`. Setelah beberapa detik, `window.__glb` berisi model (base64) dan `window.__tex` berisi gambarnya. Simpan sebagai `/tmp/bk/r.glb` dan `/tmp/bk/<nama>.png`.
2. `pip install bpy opencv-python-headless oidn tbb pillow`
3. `python studio/blender/bakar.py 3072 64 dinding` menghitung cahaya. Butuh sekitar 30 menit di komputer dua inti.
4. `python studio/blender/olah.py public/3d/` membersihkan noise dan mengemas gambarnya. Salin juga `ruang.bin.gz` menjadi `public/3d/ruang.dat` dan `ruang.json` ke `data/`.
5. `python studio/blender/produk.py <folder>/ 128 1 paper,spk,tomat` membuat foto studio untuk halaman Proyek.

Hapus rute sementara tadi sebelum menerbitkan situs.
