import recipesJson from "@/data/lab-recipes.json";
import { getResource, resourcesBySlugs, type Resource } from "@/lib/catalog";
import { landmarkPapers, type LandmarkPaper } from "@/lib/feeds";

export type LabPart = (typeof recipesJson.recipes)[number]["parts"][number];
export type LabRecipe = (typeof recipesJson.recipes)[number];

export const LAB_CHECKED = recipesJson.checked;
export const LAB_NOTE = recipesJson.note;
export const labRecipes = recipesJson.recipes as LabRecipe[];

export const LAB_DOMAINS = [
  ["", "All"],
  ["ground", "Ground"],
  ["air", "Air"],
  ["water", "Water"],
  ["space", "Space"],
  ["humanoids", "Humanoids"],
  ["core-stack", "Core stack"],
] as const;

export const LAB_DIFFICULTIES = [
  ["", "All"],
  ["beginner", "Beginner"],
  ["intermediate", "Intermediate"],
  ["advanced", "Advanced"],
  ["research", "Research"],
] as const;

export function getRecipe(id: string) {
  return labRecipes.find((recipe) => recipe.id === id);
}

export function recipeStacks(recipe: LabRecipe): Resource[] {
  return resourcesBySlugs(recipe.stackIds);
}

export function recipePapers(recipe: LabRecipe): LandmarkPaper[] {
  return recipe.paperIds
    .map((id) => landmarkPapers.find((paper) => paper.id === id))
    .filter((paper): paper is LandmarkPaper => Boolean(paper));
}

export function bomTotals(recipe: LabRecipe) {
  return recipe.parts.reduce(
    (totals, part) => ({
      costUsd: totals.costUsd + part.qty * part.costUsd,
      massG: totals.massG + part.qty * part.massG,
      powerW: totals.powerW + part.qty * part.powerW,
    }),
    { costUsd: 0, massG: 0, powerW: 0 },
  );
}

export function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

export function formatMass(grams: number) {
  if (grams >= 1000) return `${(grams / 1000).toFixed(2)} kg`;
  return `${grams.toFixed(0)} g`;
}

export function domainLabel(domain: string) {
  return LAB_DOMAINS.find(([id]) => id === domain)?.[1] || domain;
}

export function missingRecipeStacks(recipe: LabRecipe) {
  return recipe.stackIds.filter((id) => !getResource(id));
}
