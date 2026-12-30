import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
