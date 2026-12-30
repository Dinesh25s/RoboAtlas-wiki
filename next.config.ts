import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/stacks", destination: "/domains", permanent: false },
      { source: "/paths", destination: "/learn", permanent: false },
      { source: "/paths/:slug", destination: "/learn/:slug", permanent: false },
      { source: "/explore", destination: "/domains", permanent: false },
      { source: "/workbench", destination: "/tools", permanent: false },
      { source: "/catalog", destination: "/domains", permanent: false },
      { source: "/wiki", destination: "/domains", permanent: false },
    ];
  },
};

export default nextConfig;
