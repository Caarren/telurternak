import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Vercel auto-handles output; no `output: "standalone"` needed. */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
