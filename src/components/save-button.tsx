"use client";

import { Button } from "@/components/ui/button";
import { readJson, useLocalJson, writeJson } from "@/lib/local-store";

const KEY = "roboatlas_saved";

export function readSaved(): string[] {
  return readJson<string[]>(KEY, []);
}

export function SaveButton({ slug }: { slug: string }) {
  const saved = JSON.parse(useLocalJson(KEY, [] as string[])) as string[];
  const isSaved = saved.includes(slug);

  return (
    <Button
      variant={isSaved ? "default" : "outline"}
      onClick={() => {
        const current = readSaved();
        const next = current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug];
        writeJson(KEY, next);
      }}
    >
      {isSaved ? "Saved" : "Save stack"}
    </Button>
  );
}
