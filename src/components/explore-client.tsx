"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PageIntro } from "@/components/page-intro";
import { ResourceTable } from "@/components/resource-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DOMAIN_LABELS,
  TYPE_LABELS,
  USE_LABELS,
  resources,
  searchResources,
} from "@/lib/catalog";

const GROUPS = [
  ["ground", "Ground"],
  ["air", "Air"],
  ["water", "Water"],
  ["space", "Space"],
  ["humanoids", "Humanoids"],
  ["core-stack", "Shared core stack"],
] as const;

const ACTIVITY = [
  ["active", "Active"],
  ["maintained", "Maintained"],
  ["quiet", "Quiet upstream"],
  ["no_repo_signal", "No repository signal"],
] as const;

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<[string, string, number?]>;
  onChange: (value: string) => void;
}) {
  return (
    <label className="text-sm">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">{label}</span>
      <select
        className="h-8 w-full rounded-sm border border-input bg-background px-2 text-sm"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">All</option>
        {options.map(([id, text, count]) => (
          <option key={id} value={id}>
            {count != null ? `${text} (${count})` : text}
          </option>
        ))}
      </select>
    </label>
  );
}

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
  const [difficulty, setDifficulty] = useState(params.get("difficulty") || "");
  const [simulator, setSimulator] = useState(params.get("simulator") || "");
  const [status, setStatus] = useState(params.get("status") || "");
  const [middleware, setMiddleware] = useState(params.get("middleware") || "");
  const [sort, setSort] = useState(params.get("sort") || "stars");

  function sync(next: Record<string, string>) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) {
      if (value) search.set(key, value);
    }
    const qs = search.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function update(patch: Partial<Record<"q" | "type" | "domain" | "group" | "license" | "activity" | "difficulty" | "simulator" | "status" | "middleware" | "sort", string>>) {
    const next = {
      q: patch.q ?? query,
      type: patch.type ?? type,
      domain: patch.domain ?? domain,
      group: patch.group ?? group,
      license: patch.license ?? license,
      activity: patch.activity ?? activity,
      difficulty: patch.difficulty ?? difficulty,
      simulator: patch.simulator ?? simulator,
      status: patch.status ?? status,
      middleware: patch.middleware ?? middleware,
      sort: patch.sort ?? sort,
    };
    if (patch.q !== undefined) setQuery(patch.q);
    if (patch.type !== undefined) setType(patch.type);
    if (patch.domain !== undefined) setDomain(patch.domain);
    if (patch.group !== undefined) setGroup(patch.group);
    if (patch.license !== undefined) setLicense(patch.license);
    if (patch.activity !== undefined) setActivity(patch.activity);
    if (patch.difficulty !== undefined) setDifficulty(patch.difficulty);
    if (patch.simulator !== undefined) setSimulator(patch.simulator);
    if (patch.status !== undefined) setStatus(patch.status);
    if (patch.middleware !== undefined) setMiddleware(patch.middleware);
    if (patch.sort !== undefined) setSort(patch.sort);
    sync(next);
  }

  const results = useMemo(() => {
    let list = searchResources(query);
    if (type) list = list.filter((item) => item.resource_type === type);
    if (domain) list = list.filter((item) => item.primary_domain === domain || item.domain_group === domain);
    if (group) list = list.filter((item) => item.domain_group === group);
    if (license) list = list.filter((item) => item.use_class === license);
    if (activity) list = list.filter((item) => item.activity === activity);
    if (difficulty) list = list.filter((item) => item.difficulty_level === difficulty);
    if (simulator) list = list.filter((item) => ((item.simulators || []) as string[]).includes(simulator));
    if (status === "eol") list = list.filter((item) => item.ros_support_tier === "ros1_only" || (item.eol_ros_distributions || []).length > 0);
    if (status === "current") list = list.filter((item) => item.ros_support_tier !== "ros1_only" && (item.eol_ros_distributions || []).length === 0);
    if (middleware) list = list.filter((item) => ((item.frameworks || []) as string[]).includes(middleware));
    const sorted = [...list];
    if (sort === "stars") sorted.sort((a, b) => (b.repository_stars || 0) - (a.repository_stars || 0));
    if (sort === "name") sorted.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "updated") {
      sorted.sort((a, b) => (b.latest_repository_update || "").localeCompare(a.latest_repository_update || ""));
    }
    return sorted;
  }, [query, type, domain, group, license, activity, difficulty, simulator, status, middleware, sort]);

  const types = [...new Set(resources.map((item) => item.resource_type))];
  const domains = [...new Set(resources.map((item) => item.primary_domain))];
  const filtered = Boolean(query || type || domain || group || license || activity || difficulty || simulator || status || middleware);
  const difficulties = [...new Set(resources.map((item) => item.difficulty_level).filter(Boolean))];
  const simulators = [...new Set(resources.flatMap((item) => item.simulators || []))].sort();
  const middlewares = [...new Set(resources.flatMap((item) => item.frameworks || []))].sort();

  function countBy(predicate: (item: (typeof resources)[number]) => boolean) {
    return resources.filter(predicate).length;
  }

  return (
    <div className="shell py-8">
      <PageIntro kicker={`Catalog · ${resources.length} stacks`} title="Software catalog">
        Filter by robot type, license class, and upstream activity. Restricted runtimes and datasets stay labeled. Ended ROS releases are marked on each stack page.
      </PageIntro>

      <div className="mt-6 grid gap-3 border border-border bg-muted/40 p-3 md:grid-cols-2 xl:grid-cols-4">
        <label className="text-sm md:col-span-2 xl:col-span-2">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">Search</span>
          <Input value={query} onChange={(event) => update({ q: event.target.value })} placeholder="Title, repo, ROS, or tag" />
        </label>
        <FilterSelect
          label="Robot type"
          value={group}
          options={GROUPS.map(([id, label]) => [id, label, countBy((item) => item.domain_group === id)])}
          onChange={(value) => update({ group: value })}
        />
        <FilterSelect
          label="Type"
          value={type}
          options={types.map((item) => [item, TYPE_LABELS[item] || item, countBy((entry) => entry.resource_type === item)])}
          onChange={(value) => update({ type: value })}
        />
        <FilterSelect
          label="License"
          value={license}
          options={Object.entries(USE_LABELS)
            .filter(([id]) => countBy((item) => item.use_class === id) > 0)
            .map(([id, label]) => [id, label, countBy((item) => item.use_class === id)])}
          onChange={(value) => update({ license: value })}
        />
        <FilterSelect
          label="Activity"
          value={activity}
          options={ACTIVITY.map(([id, label]) => [id, label, countBy((item) => item.activity === id)])}
          onChange={(value) => update({ activity: value })}
        />
        <FilterSelect
          label="Difficulty"
          value={difficulty}
          options={difficulties.map((item) => [item, item, countBy((entry) => entry.difficulty_level === item)])}
          onChange={(value) => update({ difficulty: value })}
        />
        <FilterSelect
          label="Simulator"
          value={simulator}
          options={simulators.map((item) => [item, item, countBy((entry) => ((entry.simulators || []) as string[]).includes(item))])}
          onChange={(value) => update({ simulator: value })}
        />
        <FilterSelect
          label="Middleware"
          value={middleware}
          options={middlewares.map((item) => [item, item, countBy((entry) => ((entry.frameworks || []) as string[]).includes(item))])}
          onChange={(value) => update({ middleware: value })}
        />
        <FilterSelect
          label="ROS status"
          value={status}
          options={[
            ["current", "Current ROS support", countBy((item) => item.ros_support_tier !== "ros1_only" && (item.eol_ros_distributions || []).length === 0)],
            ["eol", "Ended ROS listed", countBy((item) => item.ros_support_tier === "ros1_only" || (item.eol_ros_distributions || []).length > 0)],
          ]}
          onChange={(value) => update({ status: value })}
        />
        <FilterSelect
          label="Catalog domain"
          value={domain}
          options={domains.map((item) => [item, DOMAIN_LABELS[item] || item, countBy((entry) => entry.primary_domain === item)])}
          onChange={(value) => update({ domain: value })}
        />
        <label className="text-sm">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">Sort</span>
          <select
            className="h-8 w-full rounded-sm border border-input bg-background px-2 text-sm"
            value={sort}
            onChange={(event) => update({ sort: event.target.value })}
          >
            <option value="stars">Most stars</option>
            <option value="updated">Recently pushed</option>
            <option value="name">A to Z</option>
          </select>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{results.length} matching stacks</p>
        {filtered ? (
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setType("");
              setDomain("");
              setGroup("");
              setLicense("");
              setActivity("");
              setDifficulty("");
              setSimulator("");
              setStatus("");
              setMiddleware("");
              setSort("stars");
              router.replace(pathname, { scroll: false });
            }}
          >
            Clear filters
          </Button>
        ) : null}
      </div>
      <div className="mt-3">
        {results.length === 0 ? (
          <div className="border border-border px-4 py-8 text-sm text-muted-foreground">Nothing matches these filters. Clear a filter or try a shorter search.</div>
        ) : (
          <ResourceTable resources={results} />
        )}
      </div>
    </div>
  );
}
