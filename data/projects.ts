/**
 * ========================================
 * PROJECTS DATA
 * ========================================
 * Add, edit, or remove projects here.
 * Each project will automatically appear on the
 * Projects page and featured ones on the Home page.
 */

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
  /** Emoji icon for the project card */
  icon: string;
}

export const projects: Project[] = [
  {
    id: "ai-citation-network",
    title: "Paper AI Paling Berpengaruh Lintas Bidang",
    description:
      "Analisis jaringan sitasi 236.045 paper dari 100 jurnal AI (2016–2026) untuk mengukur pengaruhnya di luar bidang AI, lengkap dengan dashboard interaktif.",
    tech: ["Python", "LightGBM", "Streamlit", "D3.js", "Gephi"],
    liveUrl: "https://dashboard-medsos-paper.streamlit.app/",
    githubUrl: "https://github.com/ichlasulamalalulilhaq/paper-artificial-intelligence-paling-berpengaruh-lintas-bidang-akademik",
    featured: true,
    icon: "🕸️",
  },
  {
    id: "spk-kredit-mikro",
    title: "SPK Prioritisasi Kredit Mikro",
    description:
      "Prototipe sistem pendukung keputusan yang menggabungkan prediksi gagal bayar, AHP, dan TOPSIS untuk memeringkat pemohon kredit koperasi.",
    tech: ["Python", "Scikit-learn", "AHP", "TOPSIS", "Streamlit"],
    githubUrl: "https://github.com/ichlasulamalalulilhaq/SPK",
    featured: true,
    icon: "⚖️",
  },
  {
    id: "tomato-disease-detection",
    title: "Deteksi Penyakit Tomat",
    description:
      "Deteksi lima jenis gangguan pada tanaman tomat dari citra digital menggunakan YOLOv8, dengan mAP50 sebesar 0,79.",
    tech: ["Python", "PyTorch", "YOLOv8"],
    githubUrl: "https://github.com/ichlasulamalalulilhaq/tomato-disease-detection-yolov8",
    featured: true,
    icon: "🍅",
  },
  {
    id: "nlp-website",
    title: "Website Materi NLP",
    description:
      "Website materi mata kuliah Natural Language Processing: konsep dasar, komputasi linguistik, dan tantangan pemrosesan bahasa.",
    tech: ["React", "Vite", "React Router"],
    githubUrl: "https://github.com/ichlasulamalalulilhaq/Natural-Language-Processing",
    featured: false,
    icon: "💬",
  },
  {
    id: "personal-website",
    title: "Personal Website",
    description:
      "Website portfolio pribadi dengan dark theme, animasi halus, dan desain glassmorphism.",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Three.js"],
    liveUrl: "https://ichlasulamalalulilhaq.github.io/Portfolio/",
    githubUrl: "https://github.com/ichlasulamalalulilhaq/Portfolio",
    featured: false,
    icon: "🌐",
  },
  {
    id: "dashboard-monitoring",
    title: "Dashboard Monitoring",
    description:
      "Sistem dashboard real-time untuk monitoring operasional dengan visualisasi data interaktif dan notifikasi otomatis.",
    tech: ["Next.js", "TypeScript", "Chart.js", "Supabase"],
    featured: false,
    icon: "📊",
  },
  {
    id: "data-analysis",
    title: "Data Analysis Pipeline",
    description:
      "Pipeline analisis data untuk customer segmentation menggunakan clustering algorithms dan visualisasi interaktif.",
    tech: ["Python", "Pandas", "Scikit-learn", "Matplotlib"],
    featured: false,
    icon: "🔬",
  },
  {
    id: "mobile-app",
    title: "Mobile Delivery App",
    description:
      "Aplikasi mobile untuk manajemen pengiriman dengan fitur tracking real-time dan notifikasi push.",
    tech: ["Flutter", "Dart", "Firebase", "Go"],
    featured: false,
    icon: "📱",
  },
  {
    id: "ml-fraud-detection",
    title: "Fraud Detection System",
    description:
      "Sistem deteksi fraud menggunakan machine learning dengan federated learning untuk menjaga privasi data.",
    tech: ["Python", "PyTorch", "R-GCN", "NetworkX"],
    featured: false,
    icon: "🛡️",
  },
  {
    id: "automation-scripts",
    title: "Automation Toolkit",
    description:
      "Kumpulan script automasi untuk mempermudah workflow development dan deployment.",
    tech: ["Python", "Bash", "Docker", "GitHub Actions"],
    featured: false,
    icon: "⚙️",
  },
];
