"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { searchHubGroups } from "@/lib/search-index";

export function HomeSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const groups = useMemo(() => searchHubGroups(query), [query]);

  return (
    <div className="mt-5">
      <form
        className="flex w-full gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const q = query.trim();
          router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
        }}
      >
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Nav2, PX4, Jazzy, URDF…"
          aria-label="Search stacks, library, paths, and papers"
        />
        <Button type="submit">Search</Button>
      </form>
      {query.trim() ? (
        <div className="mt-3 rounded-xl border border-border bg-card p-3 text-left">
          {groups.length === 0 ? (
            <p className="text-sm text-muted-foreground">No match for that search.</p>
          ) : (
            groups.map((group) => (
              <section key={group.label} className="mb-3 last:mb-0">
                <p className="text-xs font-medium text-muted-foreground">{group.label} · {group.hits.length}</p>
                <ul className="mt-1">
                  {group.hits.map((hit) => (
                    <li key={`${hit.kind}-${hit.href}-${hit.title}`}>
                      {hit.href.startsWith("http") ? (
                        <a href={hit.href} className="block py-1.5 text-sm hover:underline" rel="noreferrer">{hit.title}</a>
                      ) : (
                        <Link href={hit.href} className="block py-1.5 text-sm hover:underline">{hit.title}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
