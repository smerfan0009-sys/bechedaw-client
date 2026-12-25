import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [
      {
        source: "/api/auth/:path*",
        destination:
          "https://bechedaw-server-eosin-tau.vercel.app/api/auth/:path*",
      },
      {
        source: "/api/:path*",
        destination: "https://bechedaw-server-eosin-tau.vercel.app/api/:path*",
      },
    ];
  },
};

export default nextConfig;
