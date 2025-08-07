import type { NextConfig } from "next";
import CopyPlugin from 'copy-webpack-plugin'; 

const nextconfig: NextConfig = {
  experimental: {
    serverComponentsHmrCache: false,
    nodeMiddleware: true,
  },
  output: "standalone",
  outputFileTracingIncludes: {
    '/src/infrastructure/apple/passkit/assets/': ['./assets/*'],
    '/src/infrastructure/aws/email_templates/': ['./assets/*'],
  },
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
  crossOrigin: 'anonymous',
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.plugins.push(new CopyPlugin({
        patterns: [
          { from: 'src/infrastructure/apple/passkit/assets', to: 'assets' },
          { from: 'src/infrastructure/aws/email_templates', to: 'assets' },
        ],
      }));
    }
    return config;
  },
};

export default nextconfig;