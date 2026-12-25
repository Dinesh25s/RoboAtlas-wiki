"use client";

import { ResourceCard } from "@/components/resource-card";
import { resourcesBySlugs } from "@/lib/catalog";
import { useLocalJson } from "@/lib/local-store";

export function SavedClient() {
  const slugs = JSON.parse(useLocalJson("sarisa_saved", [] as string[])) as string[];
  const saved = resourcesBySlugs(slugs);

  return (
    <div className="shell py-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal">This browser</p>
      <h1 className="mt-2 text-4xl sm:text-6xl">Saved stacks</h1>
      {saved.length === 0 ? (
        <div className="panel mt-6 p-8 text-muted-foreground">No stacks saved yet. Open a resource and choose Save stack.</div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {saved.map((resource) => <ResourceCard key={resource.slug} resource={resource} />)}
        </div>
      )}
    </div>
  );
}
