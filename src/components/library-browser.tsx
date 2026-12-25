"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { LIBRARY_TOPICS, type LibraryItem, type LibraryTopicId } from "@/lib/library";

export function LibraryBrowser({ items }: { items: LibraryItem[] }) {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || "");
  const [topic, setTopic] = useState<LibraryTopicId | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (topic !== "all" && item.topic !== topic) return false;
      if (!q) return true;
      return `${item.title} ${item.provider} ${item.note} ${item.access}`.toLowerCase().includes(q);
    });
  }, [items, query, topic]);

  return (
    <div>
      <div className="float-card mt-6 grid gap-3 p-4 md:grid-cols-[1fr_auto]">
        <label className="text-sm">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">Search the library</span>
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ROS 2, SLAM, Git, Nav2, simulator…" />
        </label>
        <p className="self-end text-sm text-muted-foreground">{filtered.length} resources</p>
      </div>

      <nav className="mt-4 flex flex-wrap gap-2 text-sm" aria-label="Library topics">
        <button
          type="button"
          onClick={() => setTopic("all")}
          className={`rounded-full border px-3 py-1.5 ${topic === "all" ? "border-foreground bg-muted font-medium" : "border-border bg-card"}`}
        >
          All
        </button>
        {LIBRARY_TOPICS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTopic(item.id)}
            className={`rounded-full border px-3 py-1.5 ${topic === item.id ? "border-foreground bg-muted font-medium" : "border-border bg-card"}`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {LIBRARY_TOPICS.map((section) => {
        const rows = filtered.filter((item) => item.topic === section.id);
        if (rows.length === 0) return null;
        return (
          <section key={section.id} id={section.id} className="mt-10 scroll-mt-20">
            <h2 className="text-lg">{section.label}</h2>
            <div className="mt-3 overflow-x-auto border border-border">
              <table className="data-table min-w-[760px]">
                <thead>
                  <tr>
                    <th>Resource</th>
                    <th>Provider</th>
                    <th>Access</th>
                    <th>Why it is here</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <a href={item.url} className="font-medium hover:underline" rel="noreferrer">
                          {item.title}
                        </a>
                        {item.href ? (
                          <div className="mt-0.5 text-xs">
                            <Link href={item.href} className="text-primary hover:underline">Open the catalog record</Link>
                          </div>
                        ) : null}
                      </td>
                      <td>{item.provider}</td>
                      <td className="whitespace-nowrap">{item.access}</td>
                      <td className="text-muted-foreground">{item.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      {filtered.length === 0 ? (
        <p className="mt-8 border border-border px-4 py-6 text-sm text-muted-foreground">No library resource matches that search.</p>
      ) : null}
    </div>
  );
}
