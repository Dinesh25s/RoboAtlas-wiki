"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { USE_LABELS, activityLabel, formatStars, resources, rosTierLabel } from "@/lib/catalog";
import { TIER_LABEL, lastVerifiedLabel, verificationTier } from "@/lib/trust";

export function CompareClient() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const rawIds = (params.get("ids") || "nav2,px4-autopilot").split(",").filter(Boolean);
  const knownIds = rawIds.filter((slug) => resources.some((item) => item.slug === slug));
  const initial = knownIds.slice(0, 4);
  const fallback = ["nav2", "px4-autopilot"];
  const dropped = rawIds.length > 0 && (knownIds.length !== rawIds.length || knownIds.length > 4);
  const [selected, setSelected] = useState<string[]>(initial.length ? initial : fallback);
  const [limitNote, setLimitNote] = useState(
    dropped ? "Compare keeps the first four known stacks from the link. Extra or unknown ids were dropped." : "",
  );
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (dropped) sync(selected);
    // Rewrite a bad compare link once, after the first paint.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chosen = useMemo(
    () => selected.map((slug) => resources.find((item) => item.slug === slug)).filter(Boolean),
    [selected],
  );

  const chips = useMemo(() => {
    const selectedResources = selected
      .map((slug) => resources.find((item) => item.slug === slug))
      .filter((item): item is (typeof resources)[number] => Boolean(item));
    const rest = resources.filter((item) => !selected.includes(item.slug));
    const filtered = query.trim()
      ? rest.filter((item) => `${item.title} ${item.slug}`.toLowerCase().includes(query.trim().toLowerCase()))
      : rest.slice(0, 16);
    return [...selectedResources, ...filtered];
  }, [query, selected]);

  function sync(next: string[]) {
    const search = new URLSearchParams();
    if (next.length) search.set("ids", next.join(","));
    const qs = search.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function toggle(slug: string) {
    if (selected.includes(slug)) {
      const next = selected.filter((item) => item !== slug);
      setLimitNote("");
      setSelected(next);
      sync(next);
      return;
    }
    if (selected.length >= 4) {
      setLimitNote("Compare holds four stacks. Remove one before adding another.");
      return;
    }
    const next = [...selected, slug];
    setLimitNote("");
    setSelected(next);
    sync(next);
  }

  function add(slug: string) {
    if (selected.includes(slug)) {
      setLimitNote("That stack is already in the comparison.");
      return;
    }
    toggle(slug);
  }

  const rows: Array<[string, (slug: string) => string]> = [
    ["Verification", (slug) => {
      const resource = resources.find((item) => item.slug === slug);
      return resource ? TIER_LABEL[verificationTier(resource)] : "—";
    }],
    ["Last verified", (slug) => {
      const resource = resources.find((item) => item.slug === slug);
      return resource ? lastVerifiedLabel(resource) : "—";
    }],
    ["License class", (slug) => USE_LABELS[resources.find((item) => item.slug === slug)?.use_class || "unverified"]],
    ["SPDX", (slug) => resources.find((item) => item.slug === slug)?.license_spdx || "Not verified"],
    ["Stars", (slug) => formatStars(resources.find((item) => item.slug === slug)?.repository_stars)],
    ["Activity", (slug) => {
      const resource = resources.find((item) => item.slug === slug);
      return resource ? activityLabel(resource) : "—";
    }],
    ["ROS support", (slug) => rosTierLabel(resources.find((item) => item.slug === slug)?.ros_support_tier)],
    ["Current ROS", (slug) => (resources.find((item) => item.slug === slug)?.current_ros_distributions || []).join(", ") || "Not ROS-specific"],
    ["Ended ROS", (slug) => (resources.find((item) => item.slug === slug)?.eol_ros_distributions || []).join(", ") || "None listed"],
    ["Simulators", (slug) => (resources.find((item) => item.slug === slug)?.simulators || []).join(", ") || "None recorded"],
    ["Hardware notes", (slug) => (resources.find((item) => item.slug === slug)?.hardware_requirements || []).join("; ") || "None recorded"],
    ["Languages", (slug) => (resources.find((item) => item.slug === slug)?.programming_languages || []).join(", ") || "Not recorded"],
    ["Difficulty", (slug) => resources.find((item) => item.slug === slug)?.difficulty_level || "Not recorded"],
  ];

  return (
    <div className="shell py-8">
      <p className="text-xs font-medium text-muted-foreground">Side by side · up to four stacks</p>
      <h1 className="mt-1 text-[1.75rem] leading-tight">Compare stacks</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">Line up license, ROS support, recorded hardware notes, and upstream activity. Specs that are not in the catalog, such as gyro bias or street price, stay off this table. The address bar keeps the selection.</p>
      {limitNote ? <p className="mt-3 text-sm text-brass" role="alert">{limitNote}</p> : null}
      <label className="mt-6 block text-sm">
        <span className="mb-1 block text-muted-foreground">Find a stack</span>
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nav2, PX4, BlueOS…" />
      </label>
      <div className="mt-4 flex flex-wrap gap-2">
        {chips.map((resource) => (
          <button
            key={resource.slug}
            type="button"
            onClick={() => toggle(resource.slug)}
            aria-pressed={selected.includes(resource.slug)}
            className={`rounded-full border px-3 py-1 text-sm ${selected.includes(resource.slug) ? "border-foreground bg-muted font-medium" : "border-border bg-card"}`}
          >
            {resource.title}
          </button>
        ))}
      </div>
      {query.trim() && chips.length === selected.length ? <p className="mt-3 text-sm text-muted-foreground">No other stack matches that search.</p> : null}
      <label className="mt-4 block text-sm text-muted-foreground">
        Add any stack
        <select
          className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
          value=""
          onChange={(event) => {
            if (event.target.value) add(event.target.value);
          }}
        >
          <option value="">Choose a stack</option>
          {resources.map((resource) => <option key={resource.slug} value={resource.slug}>{resource.title}</option>)}
        </select>
      </label>
      {chosen.length === 0 ? (
        <div className="panel mt-6 p-8 text-muted-foreground">Select at least one stack.</div>
      ) : (
        <>
        <p className="mt-6 text-xs text-muted-foreground md:hidden">Swipe the table sideways to see every stack.</p>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr>
                <th className="border-b border-border p-3 text-left text-xs font-medium text-muted-foreground">Field</th>
                {chosen.map((resource) => (
                  <th key={resource!.slug} className="border-b border-border p-3 text-left">
                    <Link href={`/resources/${resource!.slug}`} className="hover:text-brass">{resource!.title}</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, read]) => (
                <tr key={label}>
                  <td className="border-b border-border p-3 text-muted-foreground">{label}</td>
                  {chosen.map((resource) => (
                    <td key={resource!.slug} className="border-b border-border p-3">{read(resource!.slug)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
}
