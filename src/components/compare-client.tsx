"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { USE_LABELS, activityLabel, formatStars, resources } from "@/lib/catalog";

export function CompareClient() {
  const params = useSearchParams();
  const initial = (params.get("ids") || "nav2,px4-autopilot").split(",").filter(Boolean).slice(0, 4);
  const [selected, setSelected] = useState<string[]>(initial.length ? initial : ["nav2"]);
  const [limitNote, setLimitNote] = useState("");

  const chosen = useMemo(
    () => selected.map((slug) => resources.find((item) => item.slug === slug)).filter(Boolean),
    [selected],
  );

  function toggle(slug: string) {
    setSelected((current) => {
      if (current.includes(slug)) {
        setLimitNote("");
        return current.filter((item) => item !== slug);
      }
      if (current.length >= 4) {
        setLimitNote("Compare holds four stacks. Remove one before adding another.");
        return current;
      }
      setLimitNote("");
      return [...current, slug];
    });
  }

  const rows: Array<[string, (slug: string) => string]> = [
    ["License class", (slug) => USE_LABELS[resources.find((item) => item.slug === slug)?.use_class || "unverified"]],
    ["SPDX", (slug) => resources.find((item) => item.slug === slug)?.license_spdx || "Not verified"],
    ["Stars", (slug) => formatStars(resources.find((item) => item.slug === slug)?.repository_stars)],
    ["Activity", (slug) => {
      const resource = resources.find((item) => item.slug === slug);
      return resource ? activityLabel(resource) : "—";
    }],
    ["Current ROS", (slug) => (resources.find((item) => item.slug === slug)?.current_ros_distributions || []).join(", ") || "Not ROS-specific"],
    ["Ended ROS", (slug) => (resources.find((item) => item.slug === slug)?.eol_ros_distributions || []).join(", ") || "None listed"],
    ["Simulators", (slug) => (resources.find((item) => item.slug === slug)?.simulators || []).join(", ") || "None recorded"],
  ];

  return (
    <div className="shell py-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal">Side by side · up to four stacks</p>
      <h1 className="mt-2 text-4xl sm:text-6xl">Compare before you commit.</h1>
      <p className="mt-3 text-muted-foreground">Line up license, ROS support, and upstream activity before a stack goes on the robot.</p>
      {limitNote ? <p className="mt-3 text-sm text-brass" role="alert">{limitNote}</p> : null}
      <div className="mt-6 flex flex-wrap gap-2">
        {resources.slice(0, 24).map((resource) => (
          <button
            key={resource.slug}
            type="button"
            onClick={() => toggle(resource.slug)}
            className={`rounded-full px-3 py-1.5 text-sm ${selected.includes(resource.slug) ? "bg-primary text-primary-foreground" : "border border-border"}`}
          >
            {resource.title}
          </button>
        ))}
      </div>
      <label className="mt-4 block text-sm text-muted-foreground">
        Add any stack
        <select
          className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
          value=""
          onChange={(event) => {
            if (event.target.value) toggle(event.target.value);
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
                <th className="border-b border-border p-3 text-left font-mono text-xs uppercase text-muted-foreground">Field</th>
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
