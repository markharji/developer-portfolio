import type { NextConfig } from "next";

// GitHub Pages serves the site from /<repo>. The deploy workflow sets
// PAGES_BASE_PATH; it stays empty for local work, Vercel or a custom domain.
const nextConfig: NextConfig = {
  output: "export",
  basePath: process.env.PAGES_BASE_PATH || undefined,
  images: { unoptimized: true },
};

export default nextConfig;
