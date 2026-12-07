import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // 픽셀 아트·인게임 GUI의 디테일을 지키기 위해 고품질 옵션을 허용합니다.
    qualities: [75, 90, 100],
    // 관리자가 올린 이미지 (Vercel Blob)
    remotePatterns: [{ protocol: "https", hostname: "**.public.blob.vercel-storage.com" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
