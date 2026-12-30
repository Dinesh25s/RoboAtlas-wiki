"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PidTuner } from "@/components/pid-tuner";
import { booksForDomain } from "@/lib/books";
import {
  bomTotals,
  formatMass,
  formatUsd,
  recipePapers,
  recipeStacks,
  type LabRecipe,
} from "@/lib/lab";

const LabViewer = dynamic(() => import("@/components/lab-viewer").then((mod) => mod.LabViewer), {
  ssr: false,
  loading: () => <div className="flex h-[340px] items-center justify-center rounded-2xl border border-border bg-muted text-sm text-muted-foreground sm:h-[460px]">Loading the 3D bench…</div>,
});

const MODES = [
  ["explore", "Explore", "Orbit the machine and click a part"],
  ["assemble", "Assemble", "Add one part at a time"],
  ["wire", "Wire", "Read the wiring notes for the selected part"],
  ["bom", "BOM", "Cost, mass, and power"],
  ["pid", "PID", "Tune a teaching controller"],
  ["build", "Build", "Follow the recipe steps"],
] as const;

type Mode = (typeof MODES)[number][0];

export function LabStudio({ recipe }: { recipe: LabRecipe }) {
  const [mode, setMode] = useState<Mode>("explore");
  const [assembled, setAssembled] = useState(recipe.parts.length);
  const [exploded, setExploded] = useState(false);
  const [selected, setSelected] = useState<string | null>(recipe.parts[0]?.name || null);
  const [dropped, setDropped] = useState<string[]>([]);
  const [step, setStep] = useState(0);

  const stacks = recipeStacks(recipe);
  const papers = recipePapers(recipe);
  const books = booksForDomain(recipe.domain);
  const activeParts = recipe.parts.filter((part) => !dropped.includes(part.name));
  const totals = useMemo(() => {
    return activeParts.reduce(
      (sum, part) => ({
        costUsd: sum.costUsd + part.qty * part.costUsd,
        massG: sum.massG + part.qty * part.massG,
        powerW: sum.powerW + part.qty * part.powerW,
      }),
      { costUsd: 0, massG: 0, powerW: 0 },
    );
  }, [activeParts]);
  const selectedPart = recipe.parts.find((part) => part.name === selected) || recipe.parts[0];
  const fullTotals = bomTotals(recipe);

  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-[220px_1fr]">
      <nav className="float-card order-2 h-fit p-2 lg:order-1" aria-label="Lab modes">
        {MODES.map(([id, label, detail], index) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setMode(id);
              if (id === "assemble") setAssembled(0);
              if (id === "explore") setAssembled(recipe.parts.length);
            }}
            className={`mb-1 block w-full rounded-xl px-3 py-2 text-left ${mode === id ? "bg-muted" : "hover:bg-muted/70"}`}
          >
            <span className="font-mono text-[11px] text-muted-foreground">0{index + 1}</span>
            <span className="mt-0.5 block text-sm font-medium">{label}</span>
            <span className="block text-xs text-muted-foreground">{detail}</span>
          </button>
        ))}
      </nav>

      <div className="order-1 lg:order-2">
        <div className="mb-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => setExploded((value) => !value)} className={`rounded-xl border px-3 py-1.5 text-sm font-medium ${exploded ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-foreground"}`}>
            {exploded ? "Assemble view" : "Exploded view"}
          </button>
          <Link href={recipe.bay} className="rounded-xl border border-border bg-card px-3 py-1.5 text-sm font-medium hover:border-foreground">Open the domain bay</Link>
        </div>

        <LabViewer
          recipe={recipe}
          assembled={mode === "assemble" ? assembled : recipe.parts.length}
          exploded={exploded}
          selected={selected}
          onSelect={setSelected}
        />

        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_280px]">
          <div className="float-card p-5">
            {mode === "explore" ? (
              <>
                <h2 className="text-xl">Explore</h2>
                <p className="mt-2 text-sm text-muted-foreground">Drag to orbit. Click a part to read its planning note.</p>
                {selectedPart ? (
                  <div className="mt-4">
                    <h3 className="text-base">{selectedPart.name}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{selectedPart.note}</p>
                  </div>
                ) : null}
              </>
            ) : null}
            {mode === "assemble" ? (
              <>
                <h2 className="text-xl">Assemble</h2>
                <p className="mt-2 text-sm text-muted-foreground">{assembled} of {recipe.parts.length} parts on the bench.</p>
                <div className="mt-4 flex gap-2">
                  <button type="button" className="rounded-xl border border-border px-3 py-1.5 text-sm" onClick={() => setAssembled(0)}>Clear bench</button>
                  <button type="button" className="rounded-xl bg-primary px-3 py-1.5 text-sm text-primary-foreground" onClick={() => setAssembled((value) => Math.min(recipe.parts.length, value + 1))}>Next part</button>
                </div>
                <ol className="mt-4 space-y-1 text-sm">
                  {recipe.parts.map((part, index) => (
                    <li key={part.name}>
                      <button type="button" className={index < assembled ? "text-foreground" : "text-muted-foreground"} onClick={() => setAssembled(index + 1)}>
                        {index + 1}. {part.name}
                      </button>
                    </li>
                  ))}
                </ol>
              </>
            ) : null}
            {mode === "wire" ? (
              <>
                <h2 className="text-xl">Wire</h2>
                <p className="mt-2 text-sm text-muted-foreground">Selected part: {selectedPart?.name}. {selectedPart?.note}</p>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6">
                  {recipe.wiring.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </>
            ) : null}
            {mode === "pid" ? (
              <>
                <h2 className="text-xl">PID tuner</h2>
                <p className="mt-2 text-sm text-muted-foreground">A local teaching plant. Use it to see overshoot and settling before you copy gains onto hardware.</p>
                <div className="mt-4">
                  <PidTuner />
                </div>
              </>
            ) : null}
            {mode === "bom" ? (
              <>
                <h2 className="text-xl">Bill of materials</h2>
                <p className="mt-2 text-sm text-muted-foreground">Planning estimates. Drop an optional part to recompute the totals. Full recipe: {formatUsd(fullTotals.costUsd)}.</p>
                <ul className="mt-4 space-y-2">
                  {recipe.parts.map((part) => (
                    <li key={part.name} className="flex items-start justify-between gap-3 text-sm">
                      <label className="flex items-start gap-2">
                        <input
                          type="checkbox"
                          checked={!dropped.includes(part.name)}
                          onChange={() => setDropped((current) => current.includes(part.name) ? current.filter((name) => name !== part.name) : [...current, part.name])}
                        />
                        <span>{part.name} · {formatUsd(part.qty * part.costUsd)}</span>
                      </label>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm">Total {formatUsd(totals.costUsd)} · {formatMass(totals.massG)} · {totals.powerW.toFixed(1)} W</p>
              </>
            ) : null}
            {mode === "build" ? (
              <>
                <h2 className="text-xl">Build</h2>
                <p className="mt-2 font-mono text-xs text-muted-foreground">Step {step + 1} of {recipe.steps.length}</p>
                <h3 className="mt-2 text-base">{recipe.steps[step]?.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{recipe.steps[step]?.detail}</p>
                <div className="mt-4 flex gap-2">
                  <button type="button" className="rounded-xl border border-border px-3 py-1.5 text-sm" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))}>Back</button>
                  <button type="button" className="rounded-xl bg-primary px-3 py-1.5 text-sm text-primary-foreground" disabled={step >= recipe.steps.length - 1} onClick={() => setStep((value) => Math.min(recipe.steps.length - 1, value + 1))}>Next step</button>
                </div>
              </>
            ) : null}
          </div>

          <aside className="float-card p-5">
            <h2 className="text-base">Tied to the catalog</h2>
            <ul className="mt-3 space-y-1 text-sm">
              {stacks.map((stack) => (
                <li key={stack.slug}><Link href={`/resources/${stack.slug}`} className="text-primary hover:underline">{stack.title}</Link></li>
              ))}
            </ul>
            <h3 className="mt-5 text-sm font-medium">Books</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {books.slice(0, 4).map((book) => (
                <li key={book.id}><Link href={`/library/${book.id}`} className="text-primary hover:underline">{book.title}</Link></li>
              ))}
            </ul>
            <h3 className="mt-5 text-sm font-medium">Papers</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {papers.map((paper) => (
                <li key={paper.id}><a href={paper.url} className="text-primary hover:underline" rel="noreferrer">{paper.title}</a></li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </div>
  );
}
