import type { NextConfig } from "next";

// GitHub Pages menyajikan situs ini di /Portfolio, bukan di root domain.
// Saat `npm run dev`, situs tetap berjalan di http://localhost:3000/.
const basePath = process.env.NODE_ENV === "production" ? "/Portfolio" : "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
