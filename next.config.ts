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
    // 60 is for small thumbnails (artwork page); 75 is the default for everything else.
    qualities: [60, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },

};

export default nextConfig;
