"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { LAB_DIFFICULTIES, LAB_DOMAINS, bomTotals, domainLabel, formatMass, formatUsd, labRecipes } from "@/lib/lab";

export function LabBrowser() {
  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState("");
  const [difficulty, setDifficulty] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return labRecipes.filter((recipe) => {
      if (domain && recipe.domain !== domain) return false;
      if (difficulty && recipe.difficulty !== difficulty) return false;
      if (!q) return true;
      const haystack = [recipe.title, recipe.goal, recipe.summary, recipe.domain, recipe.difficulty, ...recipe.stackIds].join(" ").toLowerCase();
      return haystack.includes(q);
    });
  }, [query, domain, difficulty]);

  return (
    <div>
      <div className="mt-4">
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search recipes, stacks, or goals" aria-label="Search lab recipes" />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {LAB_DOMAINS.map(([id, label]) => {
          const count = id ? labRecipes.filter((recipe) => recipe.domain === id).length : labRecipes.length;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setDomain(id)}
              className={`rounded-full border px-3 py-1.5 text-sm ${domain === id ? "border-primary bg-muted font-medium" : "border-border bg-card"}`}
            >
              {label} · {count}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {LAB_DIFFICULTIES.map(([id, label]) => {
          const count = id ? labRecipes.filter((recipe) => recipe.difficulty === id).length : labRecipes.length;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setDifficulty(id)}
              className={`rounded-full border px-3 py-1.5 text-sm ${difficulty === id ? "border-primary bg-muted font-medium" : "border-border bg-card"}`}
            >
              {label} · {count}
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">{results.length} matching recipes</p>
      {results.length === 0 ? (
        <p className="mt-3 border border-border px-4 py-8 text-sm text-muted-foreground">Nothing matches these filters. Clear a filter or try a shorter search.</p>
      ) : (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((recipe) => {
            const totals = bomTotals(recipe);
            return (
              <li key={recipe.id}>
                <Link href={`/lab/${recipe.id}`} className="float-card flex h-full flex-col p-4 hover:-translate-y-0.5">
                  <p className="font-mono text-[11px] text-muted-foreground">{domainLabel(recipe.domain)} · {recipe.difficulty} · {recipe.time}</p>
                  <h2 className="mt-1 text-base leading-6">{recipe.title}</h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{recipe.summary}</p>
                  <p className="mt-3 text-xs text-muted-foreground">
                    {formatUsd(totals.costUsd)} · {formatMass(totals.massG)} · {totals.powerW.toFixed(1)} W planning estimate
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
