import type { NextConfig } from "next";

const nextconfig: NextConfig = {
  experimental: {
    serverComponentsHmrCache: false,
    nodeMiddleware: true,
  },
  output: "standalone",
  rewrites: async () => [
    {
      source: '/a/:path*',
      destination: '/',
    },
  ],
  images: {
    qualities: [90],
    remotePatterns: [
      { protocol: 'https', hostname: 'maps.googleapis.com' },
      { protocol: 'https', hostname: '*.googleapis.com' },
      { protocol: 'https', hostname: '*.gstatic.com' },
      { protocol: 'https', hostname: '*.google.com' },
      { protocol: 'https', hostname: '*.googleusercontent.com' },
      { protocol: 'https', hostname: 'images.dev.vently.com' },
      { protocol: 'https', hostname: 'images.vently.com' },
      { protocol: 'https', hostname: '**.vently.com' },
      { protocol: 'http', hostname: '*.vently.com' },
    ],
  },
  assetPrefix: process.env.ASSET_PREFIX === "none" ? undefined : process.env.ASSET_PREFIX,
  crossOrigin: 'use-credentials'
};

export default nextconfig;