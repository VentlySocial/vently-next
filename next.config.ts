import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
};

interface PhaseAwareConfig {
  (phase: string): NextConfig;
}

const withAssetPrefix: PhaseAwareConfig = function () {

  const assetPrefix = process.env.ASSET_PREFIX;


  return {
    ...nextConfig,
    assetPrefix: assetPrefix === "none" ? undefined : assetPrefix
  };
};

export default withAssetPrefix;