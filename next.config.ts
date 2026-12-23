import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // No cacheComponents: OpenNext doesn't fully support it on Cloudflare yet (requests hang).
  // One address for search engines: http:// and www. answer with a permanent redirect to https://vhb.uz.
  // (Cloudflare's "Always Use HTTPS" does the http part earlier, when it is switched on for the zone.)
  async redirects() {
    const to = { destination: 'https://vhb.uz/:path*', permanent: true };
    return [
      { source: '/:path*', has: [{ type: 'host', value: 'www.vhb.uz' }], ...to },
      { source: '/:path*', has: [{ type: 'host', value: 'vhb.uz' }, { type: 'header', key: 'x-forwarded-proto', value: 'http' }], ...to },
      { source: '/:path*', has: [{ type: 'host', value: 'vhb.uz' }, { type: 'header', key: 'cf-visitor', value: '.*"scheme":"http".*' }], ...to },
    ];
  },
  async headers() {
    return [{ source: '/:path*', headers: [{ key: 'Strict-Transport-Security', value: 'max-age=31536000' }] }];
  },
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
