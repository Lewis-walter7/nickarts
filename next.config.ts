import './lib/dns-patch';
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // The gallery index became the Works page at "/".
  async redirects() {
    return [{ source: "/gallery", destination: "/", permanent: true }];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },

};

export default nextConfig;
