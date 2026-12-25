"use client";

import { readJson, useLocalJson, writeJson } from "@/lib/local-store";

export function MilestoneList({ slug, outcomes }: { slug: string; outcomes: string[] }) {
  const key = `sarisa_path_${slug}`;
  const done = JSON.parse(useLocalJson(key, [] as string[])) as string[];

  function toggle(item: string) {
    const current = readJson<string[]>(key, []);
    const next = current.includes(item) ? current.filter((entry) => entry !== item) : [...current, item];
    writeJson(key, next);
  }

  return (
    <div className="mt-4 space-y-2">
      <p className="font-mono text-xs uppercase text-muted-foreground">{done.length}/{outcomes.length} saved in this browser</p>
      {outcomes.map((item) => (
        <label key={item} className="panel flex cursor-pointer items-start gap-3 p-4">
          <input type="checkbox" className="mt-1" checked={done.includes(item)} onChange={() => toggle(item)} />
          <span className="text-sm leading-6">{item}</span>
        </label>
      ))}
    </div>
  );
}
