"use client";

import Link from "next/link";
import { Bookmark } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useLocalJson } from "@/lib/local-store";

export function SavedCount() {
  const slugs = JSON.parse(useLocalJson("roboatlas_saved", [] as string[])) as string[];
  return (
    <Link href="/saved" aria-label={`Saved stacks, ${slugs.length}`} className={buttonVariants({ variant: "ghost", size: "sm" })}>
      <Bookmark />
      <span className="tabular-nums">{slugs.length}</span>
    </Link>
  );
}
