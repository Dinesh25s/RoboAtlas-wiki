import { readFile } from "node:fs/promises";

const feeds = JSON.parse(await readFile(new URL("../src/data/feeds.json", import.meta.url), "utf8"));
const resources = JSON.parse(await readFile(new URL("../src/data/resources.json", import.meta.url), "utf8"));

const errors = [];
if (!feeds.checked) errors.push("feeds.checked missing");
if (!Array.isArray(feeds.papers) || feeds.papers.length === 0) errors.push("no papers");
if (!Array.isArray(feeds.landmark) || feeds.landmark.length === 0) errors.push("no landmark papers");
if (!Array.isArray(feeds.repositories) || feeds.repositories.length === 0) errors.push("no repositories");

const paperUrls = new Set();
for (const paper of feeds.papers || []) {
  if (!paper.title || !paper.url?.startsWith("https://arxiv.org/")) errors.push(`bad paper ${paper.id}`);
  if (paperUrls.has(paper.url)) errors.push(`duplicate paper ${paper.url}`);
  paperUrls.add(paper.url);
}

const landmarkUrls = new Set();
const resourceIds = new Set(resources.map((resource) => resource.slug));
for (const paper of feeds.landmark || []) {
  if (!paper.title || !paper.url?.startsWith("https://arxiv.org/") || !paper.why) errors.push(`bad landmark paper ${paper.id}`);
  if (landmarkUrls.has(paper.url)) errors.push(`duplicate landmark paper ${paper.url}`);
  landmarkUrls.add(paper.url);
  for (const stackId of paper.stackIds || []) {
    if (!resourceIds.has(stackId)) errors.push(`landmark ${paper.id} unknown stack ${stackId}`);
  }
}

const repoUrls = new Set();
for (const repo of feeds.repositories || []) {
  if (!repo.title || !repo.url?.startsWith("https://github.com/")) errors.push(`bad repo ${repo.id}`);
  if (repoUrls.has(repo.url)) errors.push(`duplicate repo ${repo.url}`);
  repoUrls.add(repo.url);
}

if (resources.length < 98) errors.push(`expected at least 98 stacks, found ${resources.length}`);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`ok papers=${feeds.papers.length} landmark=${feeds.landmark.length} repositories=${feeds.repositories.length} stacks=${resources.length}`);
