"use client";

import dynamic from "next/dynamic";

export const HomeHero = dynamic(() => import("@/components/home-hero").then((mod) => mod.HomeHero), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-[#070908]" />,
});
