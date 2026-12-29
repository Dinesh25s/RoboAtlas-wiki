import { readFile } from "node:fs/promises";

const recipesFile = JSON.parse(await readFile(new URL("../src/data/lab-recipes.json", import.meta.url), "utf8"));
const resources = JSON.parse(await readFile(new URL("../src/data/resources.json", import.meta.url), "utf8"));
const stacks = JSON.parse(await readFile(new URL("../catalog/data/stacks.json", import.meta.url), "utf8"));
const feeds = JSON.parse(await readFile(new URL("../src/data/feeds.json", import.meta.url), "utf8"));

const errors = [];
const recipes = recipesFile.recipes;
const resourceIds = new Set(resources.map((resource) => resource.slug));
const stackIds = new Set(stacks.map((stack) => stack.id));
const paperIds = new Set((feeds.landmark || []).map((paper) => paper.id));
const recipeIds = new Set();
const allowedDomains = new Set(["ground", "air", "water", "space", "humanoids", "core-stack"]);
const allowedDifficulty = new Set(["beginner", "intermediate", "advanced", "research"]);

if (!Array.isArray(recipes) || recipes.length === 0) errors.push("lab recipes are empty");

for (const recipe of recipes || []) {
  for (const key of ["id", "title", "goal", "summary", "domain", "difficulty", "time"]) {
    if (!recipe[key]) errors.push(`${recipe.id || "unknown"} missing ${key}`);
  }
  if (recipeIds.has(recipe.id)) errors.push(`duplicate recipe ${recipe.id}`);
  recipeIds.add(recipe.id);
  if (recipe.domain && !allowedDomains.has(recipe.domain)) errors.push(`${recipe.id} unknown domain ${recipe.domain}`);
  if (recipe.difficulty && !allowedDifficulty.has(recipe.difficulty)) errors.push(`${recipe.id} unknown difficulty ${recipe.difficulty}`);
  if (!Array.isArray(recipe.parts) || recipe.parts.length === 0) errors.push(`${recipe.id} missing parts`);
  if (!Array.isArray(recipe.steps) || recipe.steps.length === 0) errors.push(`${recipe.id} missing steps`);
  if (!Array.isArray(recipe.stackIds) || recipe.stackIds.length === 0) errors.push(`${recipe.id} missing stackIds`);
  for (const stackId of recipe.stackIds || []) {
    if (!resourceIds.has(stackId)) errors.push(`${recipe.id} stackId ${stackId} is not in src/data/resources.json`);
    if (!stackIds.has(stackId)) errors.push(`${recipe.id} stackId ${stackId} is not in catalog/data/stacks.json`);
  }
  for (const paperId of recipe.paperIds || []) {
    if (!paperIds.has(paperId)) errors.push(`${recipe.id} paperId ${paperId} is not a landmark paper`);
  }
  for (const part of recipe.parts || []) {
    for (const key of ["name", "qty", "costUsd", "massG", "powerW"]) {
      if (part[key] === undefined || part[key] === null || part[key] === "") errors.push(`${recipe.id} part missing ${key}`);
    }
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`ok recipes=${recipes.length}`);
