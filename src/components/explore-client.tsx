"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ResourceCard } from "@/components/resource-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DOMAIN_LABELS,
  TYPE_LABELS,
  USE_LABELS,
  resources,
  searchResources,
} from "@/lib/catalog";

export function ExploreClient() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState(params.get("q") || "");
  const [type, setType] = useState(params.get("type") || "");
  const [domain, setDomain] = useState(params.get("domain") || "");
  const [group, setGroup] = useState(params.get("group") || "");
  const [license, setLicense] = useState(params.get("license") || "");
  const [activity, setActivity] = useState(params.get("activity") || "");
  const [sort, setSort] = useState(params.get("sort") || "stars");

  function sync(next: Record<string, string>) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) {
      if (value) search.set(key, value);
    }
    const qs = search.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function update(patch: Partial<Record<"q" | "type" | "domain" | "group" | "license" | "activity" | "sort", string>>) {
    const next = {
      q: patch.q ?? query,
      type: patch.type ?? type,
      domain: patch.domain ?? domain,
      group: patch.group ?? group,
      license: patch.license ?? license,
      activity: patch.activity ?? activity,
      sort: patch.sort ?? sort,
    };
    if (patch.q !== undefined) setQuery(patch.q);
    if (patch.type !== undefined) setType(patch.type);
    if (patch.domain !== undefined) setDomain(patch.domain);
    if (patch.group !== undefined) setGroup(patch.group);
    if (patch.license !== undefined) setLicense(patch.license);
    if (patch.activity !== undefined) setActivity(patch.activity);
    if (patch.sort !== undefined) setSort(patch.sort);
    setPage(1);
    sync(next);
  }

  const results = useMemo(() => {
    let list = searchResources(query);
    if (type) list = list.filter((item) => item.resource_type === type);
    if (domain) list = list.filter((item) => item.primary_domain === domain || item.domain_group === domain);
    if (group) list = list.filter((item) => item.domain_group === group);
    if (license) list = list.filter((item) => item.use_class === license);
    if (activity) list = list.filter((item) => item.activity === activity);
    const sorted = [...list];
    if (sort === "stars") sorted.sort((a, b) => (b.repository_stars || 0) - (a.repository_stars || 0));
    if (sort === "name") sorted.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "updated") {
      sorted.sort((a, b) => (b.latest_repository_update || "").localeCompare(a.latest_repository_update || ""));
    }
    return sorted;
  }, [query, type, domain, group, license, activity, sort]);

  const types = [...new Set(resources.map((item) => item.resource_type))];
  const domains = [...new Set(resources.map((item) => item.primary_domain))];
  const filtered = Boolean(query || type || domain || group || license || activity);
  const pageSize = 18;
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = results.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="shell py-10">
      <p className="text-sm font-medium text-primary">Catalog · {resources.length} stacks</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">Find the stack that can survive the job.</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Filter by type, robot type, license class, and upstream activity. License class separates open code from restricted runtimes and datasets.
      </p>
      <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <label className="text-sm xl:col-span-1">
          <span className="mb-1 block text-muted-foreground">Search</span>
          <Input value={query} onChange={(event) => update({ q: event.target.value })} placeholder="Title, repo, ROS, or tag" />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Type</span>
          <select className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm" value={type} onChange={(event) => update({ type: event.target.value })}>
            <option value="">All types</option>
            {types.map((item) => <option key={item} value={item}>{TYPE_LABELS[item] || item}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Robot type</span>
          <select className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm" value={group} onChange={(event) => update({ group: event.target.value })}>
            <option value="">All robot types</option>
            <option value="ground">Ground</option>
            <option value="air">Air</option>
            <option value="water">Water</option>
            <option value="space">Space</option>
            <option value="humanoids">Humanoids</option>
            <option value="core-stack">Shared core stack</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Catalog domain</span>
          <select className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm" value={domain} onChange={(event) => update({ domain: event.target.value })}>
            <option value="">All catalog domains</option>
            {domains.map((item) => <option key={item} value={item}>{DOMAIN_LABELS[item] || item}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">License</span>
          <select className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm" value={license} onChange={(event) => update({ license: event.target.value })}>
            <option value="">All licenses</option>
            {Object.entries(USE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Activity</span>
          <select className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm" value={activity} onChange={(event) => update({ activity: event.target.value })}>
            <option value="">Any activity</option>
            <option value="active">Active</option>
            <option value="maintained">Maintained</option>
            <option value="quiet">Quiet upstream</option>
            <option value="no_repo_signal">No repository signal</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted-foreground">Sort</span>
          <select className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm" value={sort} onChange={(event) => update({ sort: event.target.value })}>
            <option value="stars">Most stars</option>
            <option value="updated">Recently pushed</option>
            <option value="name">A to Z</option>
          </select>
        </label>
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{results.length} matching stacks</p>
        {filtered ? <Button variant="outline" onClick={() => { setQuery(""); setType(""); setDomain(""); setGroup(""); setLicense(""); setActivity(""); setSort("stars"); setPage(1); router.replace(pathname, { scroll: false }); }}>Clear filters</Button> : null}
      </div>
      {results.length === 0 ? (
        <div className="panel mt-4 p-8 text-muted-foreground">Nothing matches these filters. Clear a filter or try a shorter search.</div>
      ) : (
        <>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((resource) => <ResourceCard key={resource.slug} resource={resource} />)}
          </div>
          {pageCount > 1 ? (
            <div className="mt-6 flex items-center justify-between gap-3">
              <Button variant="outline" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>Previous</Button>
              <p className="text-sm text-muted-foreground">Page {currentPage} of {pageCount}</p>
              <Button variant="outline" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}>Next</Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
