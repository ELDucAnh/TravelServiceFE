import type { NextConfig } from "next";

const storage = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const nextConfig: NextConfig = {
  // Keep development hot reloads from overwriting production server chunks.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  images: {
    deviceSizes: [384, 480, 640, 768, 960, 1280, 1440, 1920],
    imageSizes: [48, 64, 96, 128, 192, 256, 320],
    minimumCacheTTL: 86400,
    // Only immutable CMS uploads are fetched by the Next.js optimizer.
    remotePatterns: storage?.startsWith("https://")
      ? [new URL("/storage/v1/object/public/krung-media/**", storage)]
      : [],
  },
  experimental: {
    ...(process.env.NEXT_BUILD_CPUS
      ? { cpus: Number(process.env.NEXT_BUILD_CPUS), staticGenerationMaxConcurrency: 1 }
      : {}),
    webpackMemoryOptimizations: true,
  },
};

export default nextConfig;
