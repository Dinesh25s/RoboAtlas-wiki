import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  async redirects() {
    return [
      { source: "/stacks", destination: "/explore", permanent: false },
      { source: "/paths", destination: "/learn", permanent: false },
      { source: "/paths/:slug", destination: "/learn/:slug", permanent: false },
      { source: "/tools", destination: "/workbench", permanent: false },
    ];
  },
  partialPrefetching: true,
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
