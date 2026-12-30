"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { TYPE_LABELS, activityLabel, type Resource } from "@/lib/catalog";

type ViewMode = "cards" | "table";
type SortMode = "title" | "type" | "activity";

export function DomainExplorer({ resources }: { resources: Resource[] }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [sort, setSort] = useState<SortMode>("title");
  const [view, setView] = useState<ViewMode>("cards");

  const types = useMemo(() => {
    const counts = new Map<string, number>();
    for (const resource of resources) {
      counts.set(resource.resource_type, (counts.get(resource.resource_type) || 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [resources]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const next = resources.filter((resource) => {
      if (type !== "all" && resource.resource_type !== type) return false;
      if (!q) return true;
      return `${resource.title} ${resource.short_description} ${resource.license_spdx || ""} ${(resource.tags || []).join(" ")}`.toLowerCase().includes(q);
    });
    next.sort((a, b) => {
      if (sort === "type") return a.resource_type.localeCompare(b.resource_type) || a.title.localeCompare(b.title);
      if (sort === "activity") return activityLabel(a).localeCompare(activityLabel(b)) || a.title.localeCompare(b.title);
      return a.title.localeCompare(b.title);
    });
    return next;
  }, [query, resources, sort, type]);

  return (
    <div>
      <div className="sticky top-[60px] z-20 -mx-1 border-b border-border bg-background/92 px-1 py-3 backdrop-blur-md">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter stacks in this domain" aria-label="Filter stacks" />
          <div className="flex shrink-0 flex-wrap gap-2">
            <label className="sr-only" htmlFor="domain-sort">Sort stacks</label>
            <select id="domain-sort" value={sort} onChange={(event) => setSort(event.target.value as SortMode)} className="h-10 border border-border px-3 text-sm">
              <option value="title">Sort by title</option>
              <option value="type">Sort by type</option>
              <option value="activity">Sort by activity</option>
            </select>
            <button type="button" onClick={() => setView("cards")} className={`h-10 rounded-full border px-3 text-sm ${view === "cards" ? "border-foreground bg-muted font-medium" : "border-border bg-card"}`}>Cards</button>
            <button type="button" onClick={() => setView("table")} className={`h-10 rounded-full border px-3 text-sm ${view === "table" ? "border-foreground bg-muted font-medium" : "border-border bg-card"}`}>Table</button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Stack types">
          <button type="button" onClick={() => setType("all")} className={`rounded-full border px-3 py-1.5 text-sm ${type === "all" ? "border-foreground bg-muted font-medium" : "border-border bg-card"}`}>
            All {resources.length}
          </button>
          {types.map(([id, count]) => (
            <button key={id} type="button" onClick={() => setType(id)} className={`rounded-full border px-3 py-1.5 text-sm ${type === id ? "border-foreground bg-muted font-medium" : "border-border bg-card"}`}>
              {TYPE_LABELS[id] || id} {count}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">{filtered.length} stacks</p>

      {filtered.length === 0 ? (
        <div className="float-card mt-3 px-4 py-8 text-sm text-muted-foreground">
          No stacks match that filter.
          <button type="button" className="ml-2 text-primary hover:underline" onClick={() => { setQuery(""); setType("all"); }}>Clear filters</button>
        </div>
      ) : view === "cards" ? (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((resource) => (
            <li key={resource.slug}>
              <Link href={`/resources/${resource.slug}`} className="float-card flex h-full flex-col p-4 hover:-translate-y-0.5">
                <h3 className="text-base leading-6">{resource.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{resource.short_description}</p>
                <p className="mt-3 text-xs text-muted-foreground">
                  {TYPE_LABELS[resource.resource_type] || resource.resource_type} · {resource.license_spdx || "license not verified"} · {activityLabel(resource)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table min-w-[720px]">
            <thead>
              <tr>
                <th>Stack</th>
                <th>Type</th>
                <th>License</th>
                <th>Activity</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((resource) => (
                <tr key={resource.slug}>
                  <td>
                    <Link href={`/resources/${resource.slug}`}>{resource.title}</Link>
                    <div className="mt-0.5 text-xs text-muted-foreground">{resource.short_description}</div>
                  </td>
                  <td>{TYPE_LABELS[resource.resource_type] || resource.resource_type}</td>
                  <td>{resource.license_spdx || "Not verified"}</td>
                  <td>{activityLabel(resource)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
