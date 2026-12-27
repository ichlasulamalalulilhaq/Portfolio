/**
 * ========================================
 * PERSONAL PROFILE DATA
 * ========================================
 * Edit this file to update your personal information
 * across the entire website. This is the single source
 * of truth for all your profile data.
 */

export const profile = {
  /** Your display name */
  name: "Ichlasul Amal Al Ulil Haq",

  /** Your full name (used in meta tags & heading) */
  fullName: "Ichlasul Amal Al Ulil Haq",

  /** Your title/role */
  title: "Mahasiswa Sains Data, Universitas Sebelas Maret",

  /** A short, catchy description */
  tagline: "Saya mengolah data menjadi model machine learning, lalu membuatnya mudah dipakai lewat aplikasi web.",

  /** Longer bio for the About page */
  bio: [
    "Saya Ichlasul Amal Al Ulil Haq, mahasiswa Sains Data di Universitas Sebelas Maret. Minat utama saya ada di pertemuan antara kecerdasan buatan dan rekayasa perangkat lunak.",
    "Belakangan ini saya fokus menjembatani model data dengan antarmuka yang dipakai orang, sambil memperdalam pengembangan full-stack, machine learning, dan NLP.",
    "Di luar kuliah, saya berkontribusi ke proyek open source, mencoba framework web baru, dan melatih kemampuan memecahkan masalah.",
  ],

  /** Profile image path (put your photo in /public/images/) */
  avatar: "/images/avatar_transparent.png",

  /** Social media & contact links */
  socials: {
    github: "https://github.com/ichlasulamalalulilhaq",
    linkedin: "https://www.linkedin.com/in/ichlasul-amal-al-ulil-haq-8ab159288/",
    instagram: "https://www.instagram.com/ichlasulll_?igsh=c2RiMDlqcW1hMGtr",
    email: "ichlasridho44@gmail.com",
  },

  /** Skills grouped by category */
  skills: [
    {
      category: "Sains data",
      items: [
        "Python",
        "Pandas",
        "Scikit-learn",
        "Analisis data",
        "Visualisasi data",
      ],
    },
    {
      category: "Kecerdasan buatan",
      items: [
        "Machine Learning",
        "Deep Learning",
        "Natural Language Processing",
        "Pengembangan model",
      ],
    },
    {
      category: "Pengembangan web",
      items: [
        "React",
        "Next.js",
        "Node.js",
        "TypeScript",
        "Tailwind CSS",
      ],
    },
    {
      category: "Cloud dan alat",
      items: [
        "Microsoft Azure",
        "Git",
        "Linux",
        "VS Code",
        "SQL",
      ],
    },
  ],

  /** Education / experience timeline */
  timeline: [
    {
      year: "2026",
      title: "Hibah MBKM dan pendalaman AI",
      description:
        "Mengikuti program Hibah MBKM, termasuk magang dan pengabdian masyarakat di Kantor Pos Besar Yogyakarta. Memperdalam Next.js, deep learning, dan NLP.",
    },
    {
      year: "2025",
      title: "Web, mobile, cloud, dan AI",
      description:
        "Mempelajari pengembangan web dan mobile dengan Node.js, React, Expo, dan Flutter, serta Microsoft Azure, machine learning, dan kecerdasan buatan.",
    },
    {
      year: "2024 sampai 2025",
      title: "Organisasi mahasiswa",
      description:
        "Aktif di KOPMA dan KRNH-46, melatih kepemimpinan, komunikasi, kerja tim, dan pengelolaan proyek.",
    },
    {
      year: "2024",
      title: "Pengembangan perangkat lunak",
      description: "Mendalami C++, Java, Python, dan SQL untuk pengembangan perangkat lunak, basis data, dan pengolahan data.",
    },
    {
      year: "2023",
      title: "Mulai kuliah Sains Data",
      description: "Masuk Universitas Sebelas Maret dan mulai belajar pemrograman dengan C dan R: algoritma, pemecahan masalah, dan analisis data.",
    },
  ],
} as const;

export type Profile = typeof profile;
