import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    domains: [
      'maps.googleapis.com',
      'maps.gstatic.com',
      'lh3.googleusercontent.com',
      'maps.google.com',
      '*.googleapis.com',
      '*.gstatic.com',
      '*.google.com',
      '*.googleusercontent.com',
      'images.dev.vently.com',  // Add your main domain here
    '*.vently.com'     
    ],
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
