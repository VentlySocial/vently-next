import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverComponentsHmrCache: false,
  },
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'maps.googleapis.com',
      },
      {
        protocol: 'https',
        hostname: '*.googleapis.com',
      },
      {
        protocol: 'https',
        hostname: '*.gstatic.com',
      },
      {
        protocol: 'https',
        hostname: '*.google.com',
      },
      {
        protocol: 'https',
        hostname: '*.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: new URL(process.env.IMAGES_BASE_URL || 'https://images.dev.vently.com/').hostname,
      },
      {
        protocol: 'https',
        hostname: '**',  // This allows all HTTPS domains
      },
      {
        protocol: 'https',
        hostname: '**.vently.com',  // Specific to your domain
      }
    ],
  },
  env: {
    IMAGES_BASE_URL: process.env.IMAGES_BASE_URL || 'https://images.dev.vently.com/',
  },
};

export default nextConfig;
