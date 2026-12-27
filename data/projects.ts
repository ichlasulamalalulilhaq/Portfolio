/**
 * ========================================
 * PROJECTS DATA
 * ========================================
 * Add, edit, or remove projects here.
 * Each project will automatically appear on the
 * Projects page and featured ones on the Home page.
 */

/** Hasil asli proyek, ditampilkan sebagai diagram batang kecil. */
export interface Hasil {
  judul: string;
  baris: [string, number][];
  persen?: boolean;
  desimal?: number;
  /** Panjang batang dihitung terhadap 1, bukan terhadap nilai terbesar. */
  penuh?: boolean;
}

export interface Project {
  /** Unique identifier */
  id: string;
  /** Project title */
  title: string;
  /** Short description */
  description: string;
  /** Technologies used */
  tech: string[];
  /** Link to live demo (optional) */
  liveUrl?: string;
  /** Link to source code (optional) */
  githubUrl?: string;
  /** Whether to feature on homepage */
  featured: boolean;
  /** Gambar 3D proyek di /public/images/proyek */
  gambar?: string;
  /** Dikerjakan bersama tim. */
  tim?: boolean;
  hasil?: Hasil;
  /** Tampilkan di situs. Ubah ke true bila proyek siap ditampilkan. */
  tampil: boolean;
}

export const projects: Project[] = [
  {
    id: "paper",
    tim: true,
    title: "Paper AI Paling Berpengaruh Lintas Bidang",
    description:
      "Analisis jaringan sitasi 236.045 paper dari 100 jurnal AI (2016–2026) untuk mengukur pengaruhnya di luar bidang AI, lengkap dengan dashboard interaktif.",
    tech: ["Python", "LightGBM", "Streamlit", "D3.js", "Gephi"],
    liveUrl: "https://dashboard-medsos-paper.streamlit.app/",
    githubUrl: "https://github.com/ichlasulamalalulilhaq/paper-artificial-intelligence-paling-berpengaruh-lintas-bidang-akademik",
    featured: true,
    gambar: "/images/proyek/paper.webp",
    hasil: {
      judul: "Bidang yang paling banyak mengutip paper AI",
      baris: [["Computer Science", 0.472], ["Engineering", 0.263]],
      persen: true,
      penuh: true,
    },
    tampil: true,
  },
  {
    id: "spk",
    tim: true,
    title: "SPK Prioritisasi Kredit Mikro",
    description:
      "Prototipe sistem pendukung keputusan yang menggabungkan prediksi gagal bayar, AHP, dan TOPSIS untuk memeringkat pemohon kredit koperasi.",
    tech: ["Python", "Scikit-learn", "AHP", "TOPSIS", "Streamlit"],
    githubUrl: "https://github.com/ichlasulamalalulilhaq/SPK",
    featured: true,
    gambar: "/images/proyek/spk.webp",
    hasil: {
      judul: "Bobot tiap kriteria menurut tiga responden (AHP)",
      baris: [["Kebutuhan sosial", 0.2887], ["Risiko gagal bayar", 0.2842], ["Kapasitas angsur", 0.1666], ["Dampak produktif", 0.1025], ["Riwayat kredit", 0.1012], ["Nilai pengajuan", 0.0568]],
    },
    tampil: true,
  },
  {
    id: "tomat",
    tim: true,
    title: "Deteksi Penyakit Tomat",
    description:
      "Deteksi lima jenis gangguan pada tanaman tomat dari citra digital menggunakan YOLOv8, dengan mAP50 sebesar 0,79.",
    tech: ["Python", "PyTorch", "YOLOv8"],
    githubUrl: "https://github.com/ichlasulamalalulilhaq/tomato-disease-detection-yolov8",
    featured: true,
    gambar: "/images/proyek/tomat.webp",
    hasil: {
      judul: "Ketepatan deteksi tiap gangguan (AP50)",
      baris: [["Anthracnose", 0.994], ["Tomato Cracking", 0.85], ["Fruitworm Bore", 0.814], ["Botrytis", 0.673], ["Bacterial Spot", 0.619]],
      penuh: true,
    },
    tampil: true,
  },
  {
    id: "unscoot",
    title: "UnScoot",
    description:
      "Aplikasi antar jemput, pesan makanan, dan kirim barang untuk mahasiswa UNS di Solo. Posisi driver, status pesanan, dan chat diperbarui secara langsung.",
    tech: ["React Native", "Expo", "TypeScript", "Supabase"],
    githubUrl: "https://github.com/UnScoot/UnScoot",
    tim: true,
    featured: true,
    gambar: "/images/proyek/unscoot.webp",
    tampil: true,
  },
  {
    id: "fitbot",
    title: "FitBotAI",
    description:
      "Asisten gym untuk pemula yang menjawab pertanyaan soal latihan dan pola makan. Jawabannya diambil dari dokumen dengan teknik RAG.",
    tech: ["Python", "FastAPI", "LlamaIndex", "Llama 3.1"],
    githubUrl: "https://github.com/FitBotAI/Chatbot",
    tim: true,
    featured: false,
    gambar: "/images/proyek/fitbot.webp",
    tampil: true,
  },
  {
    // Tautan kode sengaja belum dipasang: ganti dulu AccountKey Azure di repo WeatherPrediction.
    id: "cuaca",
    title: "Prediksi Cuaca Jakarta",
    description:
      "Memprediksi kondisi cuaca harian Jakarta dari data 2020 sampai 2024. XGBoost menjadi model terbaik dengan akurasi validasi 92,3%.",
    tech: ["Python", "XGBoost", "Scikit-learn", "Microsoft Azure"],
    featured: false,
    gambar: "/images/proyek/cuaca.webp",
    hasil: {
      judul: "Akurasi validasi tiap model",
      baris: [["XGBoost", 0.9233], ["Random Forest", 0.92], ["Logistic Regression", 0.8522]],
      persen: true,
      penuh: true,
    },
    tampil: true,
  },
  {
    // Tautan kode sengaja belum dipasang: ganti dulu kunci service_role Supabase di repo Face-Recognition-Bastyasaka.
    id: "absensi",
    title: "Absensi Wajah Bastyasaka",
    description: "Aplikasi web absensi siswa yang mengenali wajah lewat kamera, lengkap dengan dashboard dan riwayat kehadiran.",
    tech: ["React", "Vite", "face-api.js", "Supabase"],
    featured: false,
    gambar: "/images/proyek/absensi.webp",
    tampil: true,
  },
  {
    id: "portfolio",
    title: "Website Portfolio",
    description:
      "Situs yang sedang Anda buka. Navigasinya berupa ruang kerja 3D yang dibuat dengan Three.js.",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Three.js"],
    liveUrl: "https://ichlasulamalalulilhaq.github.io/Portfolio/",
    githubUrl: "https://github.com/ichlasulamalalulilhaq/Portfolio",
    featured: false,
    gambar: "/images/proyek/portfolio.webp",
    tampil: true,
  },
  {
    id: "dashboard-monitoring",
    title: "Dashboard Monitoring",
    description:
      "Sistem dashboard real-time untuk monitoring operasional dengan visualisasi data interaktif dan notifikasi otomatis.",
    tech: ["Next.js", "TypeScript", "Chart.js", "Supabase"],
    featured: false,
    tampil: false,
  },
  {
    id: "data-analysis",
    title: "Data Analysis Pipeline",
    description:
      "Pipeline analisis data untuk customer segmentation menggunakan clustering algorithms dan visualisasi interaktif.",
    tech: ["Python", "Pandas", "Scikit-learn", "Matplotlib"],
    featured: false,
    tampil: false,
  },
  {
    id: "mobile-app",
    title: "Mobile Delivery App",
    description:
      "Aplikasi mobile untuk manajemen pengiriman dengan fitur tracking real-time dan notifikasi push.",
    tech: ["Flutter", "Dart", "Firebase", "Go"],
    featured: false,
    tampil: false,
  },
  {
    id: "ml-fraud-detection",
    title: "Fraud Detection System",
    description:
      "Sistem deteksi fraud menggunakan machine learning dengan federated learning untuk menjaga privasi data.",
    tech: ["Python", "PyTorch", "R-GCN", "NetworkX"],
    featured: false,
    tampil: false,
  },
  {
    id: "automation-scripts",
    title: "Automation Toolkit",
    description:
      "Kumpulan script automasi untuk mempermudah workflow development dan deployment.",
    tech: ["Python", "Bash", "Docker", "GitHub Actions"],
    featured: false,
    tampil: false,
  },
];
