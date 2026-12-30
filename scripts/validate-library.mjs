import { readFile } from "node:fs/promises";

const booksFile = JSON.parse(await readFile(new URL("../src/data/books.json", import.meta.url), "utf8"));
const resources = JSON.parse(await readFile(new URL("../src/data/resources.json", import.meta.url), "utf8"));
const recipesFile = JSON.parse(await readFile(new URL("../src/data/lab-recipes.json", import.meta.url), "utf8"));
const domainsJson = JSON.parse(await readFile(new URL("../src/data/domains.json", import.meta.url), "utf8"));
const learning = JSON.parse(await readFile(new URL("../src/data/learning.json", import.meta.url), "utf8"));
const feeds = JSON.parse(await readFile(new URL("../src/data/feeds.json", import.meta.url), "utf8"));

const errors = [];
const resourceIds = new Set(resources.map((resource) => resource.slug));
const recipeIds = new Set((recipesFile.recipes || []).map((recipe) => recipe.id));
const domainIds = new Set(["core-stack", ...domainsJson.domains.map((domain) => domain.slug)]);
const books = booksFile.books || [];
const shelves = new Set((booksFile.shelves || []).map((shelf) => shelf.id));
const seen = new Set();

if (!Array.isArray(books) || books.length === 0) errors.push("shelf books are empty");

async function checkUrl(url) {
  const headers = {
    "User-Agent": "Mozilla/5.0 (compatible; RoboAtlasLinkCheck/1.0; +https://roboatlas.amplify.app)",
    Accept: "text/html,application/pdf,application/json;q=0.9,*/*;q=0.8",
  };
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      let response = await fetch(url, { method: "HEAD", redirect: "follow", headers, signal: controller.signal });
      if (response.status === 405 || response.status === 403 || response.status === 400) {
        response = await fetch(url, { method: "GET", redirect: "follow", headers, signal: controller.signal });
      }
      return response.status;
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError;
}

for (const book of books) {
  for (const key of ["id", "title", "year", "license", "shelf", "level", "url", "about", "audience", "prerequisites"]) {
    if (!book[key]) errors.push(`${book.id || "unknown"} missing ${key}`);
  }
  if (seen.has(book.id)) errors.push(`duplicate book ${book.id}`);
  seen.add(book.id);
  if (!Array.isArray(book.authors) || book.authors.length === 0) errors.push(`${book.id} missing authors`);
  if (!shelves.has(book.shelf)) errors.push(`${book.id} unknown shelf ${book.shelf}`);
  if (!String(book.url || "").startsWith("http")) errors.push(`${book.id} url is not http(s)`);
  for (const domain of book.domains || []) {
    if (!domainIds.has(domain)) errors.push(`${book.id} unknown domain ${domain}`);
  }
  for (const stackId of book.stackIds || []) {
    if (!resourceIds.has(stackId)) errors.push(`${book.id} stackId ${stackId} is not in the catalog`);
  }
  for (const recipeId of book.recipeIds || []) {
    if (!recipeIds.has(recipeId)) errors.push(`${book.id} recipeId ${recipeId} is not a lab recipe`);
  }
}

for (const recipe of recipesFile.recipes || []) {
  if (recipe.domain && !domainIds.has(recipe.domain)) errors.push(`${recipe.id} unknown domain ${recipe.domain}`);
  for (const stackId of recipe.stackIds || []) {
    if (!resourceIds.has(stackId)) errors.push(`${recipe.id} stackId ${stackId} is not in the catalog`);
  }
}

const grouped = new Set(resources.map((resource) => resource.domain_group));
for (const group of grouped) {
  if (!domainIds.has(group)) errors.push(`resource domain_group ${group} has no domain page`);
}

for (const path of learning.paths || []) {
  for (const slug of path.recommended_resource_slugs || []) {
    if (!resourceIds.has(slug)) errors.push(`path ${path.slug} unknown stack ${slug}`);
  }
}

for (const paper of feeds.landmark || []) {
  if (paper.domain && !domainIds.has(paper.domain)) errors.push(`landmark ${paper.id} unknown domain ${paper.domain}`);
}

if (process.env.SKIP_BOOK_LINK_CHECK !== "1") {
  for (const book of books) {
    try {
      const status = await checkUrl(book.url);
      if (status < 200 || status >= 400) errors.push(`${book.id} link ${book.url} returned ${status}`);
      else console.log(`live ${status} ${book.id}`);
    } catch (error) {
      errors.push(`${book.id} link ${book.url} failed: ${error instanceof Error ? error.message : error}`);
    }
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`ok books=${books.length} domains=${domainIds.size} stacks=${resources.length}`);
