import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { ResourceCards } from "@/components/resource-cards";
import {
  bomTotals,
  domainLabel,
  formatMass,
  formatUsd,
  getRecipe,
  labRecipes,
  recipePapers,
  recipeStacks,
} from "@/lib/lab";

export const instant = false;

export function generateStaticParams() {
  return labRecipes.map((recipe) => ({ recipe: recipe.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ recipe: string }> }) {
  const { recipe } = await params;
  return { title: getRecipe(recipe)?.title || "Lab recipe" };
}

export default async function LabRecipePage({ params }: { params: Promise<{ recipe: string }> }) {
  const { recipe: recipeId } = await params;
  const recipe = getRecipe(recipeId);
  if (!recipe) notFound();

  const totals = bomTotals(recipe);
  const stacks = recipeStacks(recipe);
  const papers = recipePapers(recipe);

  return (
    <div className="shell py-8">
      <Breadcrumb items={[{ href: "/lab", label: "Lab" }, { label: recipe.title }]} />
      <header className="border-b border-border pb-5">
        <p className="text-xs font-medium text-muted-foreground">
          {domainLabel(recipe.domain)} · {recipe.difficulty} · {recipe.time}
        </p>
        <h1 className="mt-1 text-[1.75rem] leading-tight">{recipe.title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{recipe.goal}</p>
      </header>

      <section className="mt-8">
        <h2 className="text-lg">Bill of materials</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {totals.costUsd === 0 && totals.massG === 0 && totals.powerW === 0
            ? "This recipe stays in simulation. The bill of materials does not price a workstation or a robot."
            : "Planning estimates for a first build. Totals multiply quantity by the per-part figure."}
        </p>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table">
            <thead>
              <tr>
                <th>Part</th>
                <th>Qty</th>
                <th>Cost</th>
                <th>Mass</th>
                <th>Power</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {recipe.parts.map((part) => (
                <tr key={part.name}>
                  <td>{part.name}</td>
                  <td className="tabular-nums">{part.qty}</td>
                  <td className="tabular-nums">{formatUsd(part.qty * part.costUsd)}</td>
                  <td className="tabular-nums">{formatMass(part.qty * part.massG)}</td>
                  <td className="tabular-nums">{(part.qty * part.powerW).toFixed(1)} W</td>
                  <td className="text-muted-foreground">{part.note}</td>
                </tr>
              ))}
              <tr>
                <td>Total</td>
                <td />
                <td className="tabular-nums">{formatUsd(totals.costUsd)}</td>
                <td className="tabular-nums">{formatMass(totals.massG)}</td>
                <td className="tabular-nums">{totals.powerW.toFixed(1)} W</td>
                <td className="text-muted-foreground">Planning estimate</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <div>
          <h2 className="text-lg">Wiring</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-muted-foreground">
            {recipe.wiring.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <div>
          <h2 className="text-lg">Architecture</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-muted-foreground">
            {recipe.architecture.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg">Sim-first path</h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-6">
          {recipe.simFirst.map((item) => <li key={item}>{item}</li>)}
        </ol>
      </section>

      <section className="mt-8">
        <h2 className="text-lg">Steps</h2>
        <ol className="mt-3 grid gap-3">
          {recipe.steps.map((step) => (
            <li key={step.n} className="float-card p-4">
              <p className="font-mono text-[11px] text-muted-foreground">Step {step.n}</p>
              <h3 className="mt-1 text-base">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-8">
        <h2 className="text-lg">Open the matching bay and tools</h2>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <Link href={recipe.bay} className="text-primary hover:underline">Open the 3D bay</Link>
          {recipe.tools.map((tool) => (
            <Link key={tool.href} href={tool.href} className="text-primary hover:underline">{tool.label}</Link>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg">Catalog stacks</h2>
        <div className="mt-3">
          <ResourceCards resources={stacks} />
        </div>
      </section>

      <section className="mt-8 pb-6">
        <h2 className="text-lg">Landmark papers</h2>
        {papers.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No landmark papers are linked to this recipe.</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {papers.map((paper) => (
              <li key={paper.id} className="float-card p-4">
                <a href={paper.url} className="text-base font-medium text-primary hover:underline" rel="noreferrer">{paper.title}</a>
                {paper.why ? <p className="mt-2 text-sm leading-6 text-muted-foreground">{paper.why}</p> : null}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-sm">
          <Link href="/wiki/papers/landmark" className="text-primary hover:underline">All landmark papers</Link>
        </p>
      </section>
    </div>
  );
}
