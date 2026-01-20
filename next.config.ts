import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    allowedDevOrigins: ["127.0.0.1:3000"],
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        os: false,
        path: false,
        crypto: false,
        stream: false,
        buffer: false,
      };
    }
    return config;
  },
  turbopack: {
    resolveAlias: {
      fs: false,
      os: false,
      path: false,
      crypto: false,
      stream: false,
      buffer: false,
    },
  },
};

export default nextConfig;
