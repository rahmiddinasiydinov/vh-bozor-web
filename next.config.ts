import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // No cacheComponents: OpenNext doesn't fully support it on Cloudflare yet (requests hang).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
