import type { NextConfig } from "next";

// GitHub Pages serves the site from /<repo>. The deploy workflow sets
// PAGES_BASE_PATH; it stays empty for local work, Vercel or a custom domain.
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath: basePath || undefined,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
};

export default nextConfig;
