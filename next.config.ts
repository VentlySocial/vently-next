import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [new URL((process.env.IMAGES_BASE_URL || 'https://images.dev.vently.com/') + '**')],
  },
  env: {
    IMAGES_BASE_URL: process.env.IMAGES_BASE_URL || 'https://images.dev.vently.com/',
  },
};

export default nextConfig;
