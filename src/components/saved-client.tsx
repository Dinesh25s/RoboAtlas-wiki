"use client";

import { PageIntro } from "@/components/page-intro";
import { ResourceTable } from "@/components/resource-table";
import { resourcesBySlugs } from "@/lib/catalog";
import { useLocalJson } from "@/lib/local-store";

export function SavedClient() {
  const slugs = JSON.parse(useLocalJson("roboatlas_saved", [] as string[])) as string[];
  const saved = resourcesBySlugs(slugs);

  return (
    <div className="shell py-8">
      <PageIntro kicker="This browser" title="Saved stacks">
        Saved stacks stay in this browser. They are not uploaded.
      </PageIntro>
      {saved.length === 0 ? (
        <div className="mt-6 border border-border px-4 py-8 text-sm text-muted-foreground">No stacks saved yet. Open a resource and choose Save stack.</div>
      ) : (
        <div className="mt-6">
          <ResourceTable resources={saved} />
        </div>
      )}
    </div>
  );
}
