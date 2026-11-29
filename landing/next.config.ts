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
    const appUrl = process.env.APP_PROXY_URL || "https://mako-frontend-838539051108.us-central1.run.app";
    return [
      { source: "/app", destination: `${appUrl}/app` },
      { source: "/app/:path*", destination: `${appUrl}/app/:path*` },
    ];
  },
};

export default nextConfig;
