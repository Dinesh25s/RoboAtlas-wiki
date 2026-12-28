"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PageIntro } from "@/components/page-intro";
import { ResourceCards } from "@/components/resource-cards";
import { ResourceTable } from "@/components/resource-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TYPE_LABELS, resources, searchResources } from "@/lib/catalog";
import { wikiPapers } from "@/lib/feeds";
import { libraryItems, orderedPaths } from "@/lib/library";

const GROUPS = [
  ["", "All"],
  ["ground", "Ground"],
  ["air", "Air"],
  ["water", "Water"],
  ["space", "Space"],
  ["humanoids", "Humanoids"],
  ["core-stack", "Core stack"],
] as const;

const TABS = [
  ["stacks", "Stacks"],
  ["library", "Library"],
  ["paths", "Paths"],
  ["papers", "Papers"],
] as const;

export function ExploreClient() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState(params.get("q") || "");
  const [type, setType] = useState(params.get("type") || "");
  const [group, setGroup] = useState(params.get("group") || "");
  const [domain, setDomain] = useState(params.get("domain") || "");
  const [license, setLicense] = useState(params.get("license") || "");
  const [activity, setActivity] = useState(params.get("activity") || "");
  const [difficulty, setDifficulty] = useState(params.get("difficulty") || "");
  const [sort, setSort] = useState(params.get("sort") || "name");
  const [tab, setTab] = useState(params.get("tab") || "stacks");
  const [view, setView] = useState(params.get("view") || "cards");
  const [more, setMore] = useState(Boolean(params.get("license") || params.get("activity") || params.get("difficulty")));

  function sync(next: Record<string, string>) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) {
      if (value && !(key === "sort" && value === "name") && !(key === "tab" && value === "stacks") && !(key === "view" && value === "cards")) {
        search.set(key, value);
      }
    }
    const qs = search.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function update(patch: Record<string, string>) {
    const next = {
      q: patch.q ?? query,
      type: patch.type ?? type,
      group: patch.group ?? group,
      domain: patch.domain ?? domain,
      license: patch.license ?? license,
      activity: patch.activity ?? activity,
      difficulty: patch.difficulty ?? difficulty,
      sort: patch.sort ?? sort,
      tab: patch.tab ?? tab,
      view: patch.view ?? view,
    };
    if (patch.q !== undefined) setQuery(patch.q);
    if (patch.type !== undefined) setType(patch.type);
    if (patch.group !== undefined) setGroup(patch.group);
    if (patch.domain !== undefined) setDomain(patch.domain);
    if (patch.license !== undefined) setLicense(patch.license);
    if (patch.activity !== undefined) setActivity(patch.activity);
    if (patch.difficulty !== undefined) setDifficulty(patch.difficulty);
    if (patch.sort !== undefined) setSort(patch.sort);
    if (patch.tab !== undefined) setTab(patch.tab);
    if (patch.view !== undefined) setView(patch.view);
    sync(next);
  }

  const results = useMemo(() => {
    let list = searchResources(query);
    if (type) list = list.filter((item) => item.resource_type === type);
    if (group) list = list.filter((item) => item.domain_group === group);
    if (domain) list = list.filter((item) => item.primary_domain === domain || item.domain_group === domain);
    if (license) list = list.filter((item) => item.use_class === license);
    if (activity) list = list.filter((item) => item.activity === activity);
    if (difficulty) list = list.filter((item) => item.difficulty_level === difficulty);
    const sorted = [...list];
    if (sort === "stars") sorted.sort((a, b) => (b.repository_stars || 0) - (a.repository_stars || 0));
    if (sort === "name") sorted.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "updated") sorted.sort((a, b) => (b.latest_repository_update || "").localeCompare(a.latest_repository_update || ""));
    return sorted;
  }, [query, type, group, domain, license, activity, difficulty, sort]);

  const types = [...new Set(resources.map((item) => item.resource_type))];
  const library = libraryItems().filter((item) => !query || `${item.title} ${item.note}`.toLowerCase().includes(query.toLowerCase()));
  const paths = orderedPaths().filter((path) => !query || `${path.title} ${path.description}`.toLowerCase().includes(query.toLowerCase()));
  const papers = wikiPapers.filter((paper) => !query || paper.title.toLowerCase().includes(query.toLowerCase()));
  const filtered = Boolean(query || type || group || domain || license || activity || difficulty);

  const counts = {
    stacks: resources.length,
    library: libraryItems().length,
    paths: orderedPaths().length,
    papers: wikiPapers.length,
  };

  return (
    <div className="shell py-8">
      <PageIntro kicker={`Catalog · ${resources.length} stacks`} title="Browse the catalog">
        Search, then narrow by domain and type. License, activity, and difficulty stay under More filters.
      </PageIntro>

      <div className="mt-6 flex flex-wrap gap-2">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => update({ tab: id })}
            className={`rounded-full border px-3 py-1.5 text-sm ${tab === id ? "border-primary bg-muted font-medium" : "border-border bg-card"}`}
          >
            {label} · {counts[id]}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <Input value={query} onChange={(event) => update({ q: event.target.value })} placeholder="Search title, summary, or paper" aria-label="Search the catalog" />
      </div>

      {tab === "stacks" ? (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            {GROUPS.map(([id, label]) => {
              const count = id ? resources.filter((item) => item.domain_group === id).length : resources.length;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => update({ group: id })}
                  className={`rounded-full border px-3 py-1.5 text-sm ${group === id ? "border-primary bg-muted font-medium" : "border-border bg-card"}`}
                >
                  {label} · {count}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => update({ type: "" })} className={`rounded-full border px-3 py-1.5 text-sm ${type === "" ? "border-primary bg-muted font-medium" : "border-border bg-card"}`}>
              All types
            </button>
            {types.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => update({ type: item })}
                className={`rounded-full border px-3 py-1.5 text-sm ${type === item ? "border-primary bg-muted font-medium" : "border-border bg-card"}`}
              >
                {TYPE_LABELS[item] || item}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setMore((value) => !value)}>{more ? "Hide filters" : "More filters"}</Button>
            <Button variant="outline" onClick={() => update({ view: view === "cards" ? "table" : "cards" })}>{view === "cards" ? "Table" : "Cards"}</Button>
            <label className="text-sm">
              <span className="sr-only">Sort</span>
              <select className="h-8 rounded-full border border-input bg-card px-3 text-sm" value={sort} onChange={(event) => update({ sort: event.target.value })}>
                <option value="name">A to Z</option>
                <option value="stars">Most stars</option>
                <option value="updated">Recently pushed</option>
              </select>
            </label>
            {filtered ? (
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setType("");
                  setGroup("");
                  setDomain("");
                  setLicense("");
                  setActivity("");
                  setDifficulty("");
                  setSort("name");
                  router.replace(pathname, { scroll: false });
                }}
              >
                Clear filters
              </Button>
            ) : null}
          </div>
          {more ? (
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              <label className="text-sm">
                <span className="mb-1 block text-xs text-muted-foreground">License</span>
                <select className="h-8 w-full rounded-full border border-input bg-card px-3 text-sm" value={license} onChange={(event) => update({ license: event.target.value })}>
                  <option value="">All</option>
                  <option value="osi">Open source</option>
                  <option value="unverified">License not verified</option>
                </select>
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-xs text-muted-foreground">Activity</span>
                <select className="h-8 w-full rounded-full border border-input bg-card px-3 text-sm" value={activity} onChange={(event) => update({ activity: event.target.value })}>
                  <option value="">All</option>
                  <option value="active">Active</option>
                  <option value="maintained">Maintained</option>
                  <option value="quiet">Quiet upstream</option>
                  <option value="no_repo_signal">No repository signal</option>
                </select>
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-xs text-muted-foreground">Difficulty</span>
                <select className="h-8 w-full rounded-full border border-input bg-card px-3 text-sm" value={difficulty} onChange={(event) => update({ difficulty: event.target.value })}>
                  <option value="">All</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="research">Research</option>
                </select>
              </label>
            </div>
          ) : null}
          <p className="mt-4 text-sm text-muted-foreground">{results.length} matching stacks</p>
          <div className="mt-3 pb-6">
            {results.length === 0 ? (
              <div className="border border-border px-4 py-8 text-sm text-muted-foreground">Nothing matches these filters. Clear a filter or try a shorter search.</div>
            ) : view === "table" ? (
              <ResourceTable resources={results} />
            ) : (
              <ResourceCards resources={results} />
            )}
          </div>
        </>
      ) : null}

      {tab === "library" ? (
        <ul className="mt-4 grid gap-3 pb-6 sm:grid-cols-2 xl:grid-cols-3">
          {library.map((item) => (
            <li key={item.id} className="float-card p-4">
              <a href={item.url} className="text-base font-medium text-primary hover:underline" rel="noreferrer">{item.title}</a>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.note}</p>
            </li>
          ))}
        </ul>
      ) : null}

      {tab === "paths" ? (
        <ol className="mt-4 grid gap-3 pb-6 md:grid-cols-2">
          {paths.map((path, index) => (
            <li key={path.slug} className="float-card p-4">
              <p className="font-mono text-xs text-muted-foreground">Path {index + 1} · {path.estimated_hours} hours</p>
              <Link href={`/learn/${path.slug}`} className="mt-1 block text-base font-medium hover:underline">{path.title}</Link>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{path.description}</p>
            </li>
          ))}
        </ol>
      ) : null}

      {tab === "papers" ? (
        <ul className="mt-4 grid gap-3 pb-6">
          {papers.map((paper) => (
            <li key={paper.id} className="float-card p-4">
              <a href={paper.url} className="text-base font-medium text-primary hover:underline" rel="noreferrer">{paper.title}</a>
              <p className="mt-2 text-sm text-muted-foreground">{paper.published} · {paper.authors.join(", ")}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
