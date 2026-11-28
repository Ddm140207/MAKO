import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    const appUrl = process.env.APP_PROXY_URL || "http://127.0.0.1:3000";
    return [
      { source: "/app", destination: `${appUrl}/app` },
      { source: "/app/:path*", destination: `${appUrl}/app/:path*` },
    ];
  },
};

export default nextConfig;
