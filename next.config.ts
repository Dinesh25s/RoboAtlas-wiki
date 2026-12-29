import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/stacks", destination: "/explore", permanent: false },
      { source: "/paths", destination: "/learn", permanent: false },
      { source: "/paths/:slug", destination: "/learn/:slug", permanent: false },
      { source: "/tools", destination: "/workbench", permanent: false },
    ];
  },
};

export default nextConfig;
