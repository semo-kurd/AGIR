import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() { return [
    { source: "/site-admin", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }] },
    { source: "/support-admin", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }] },
    { source: "/support", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }] },
    { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }] },
  ]; },
  // Allows the sandboxed preview host to load dev resources (HMR, fonts).
  allowedDevOrigins: ["*.e2b.app", "localhost", "127.0.0.1"],
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
};

export default nextConfig;
