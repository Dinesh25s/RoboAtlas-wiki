import { readFile, writeFile } from "node:fs/promises";

const CHECKED = "2026-12-25";

async function get(url, headers = {}) {
  const response = await fetch(url, {
    headers: { "User-Agent": "roboatlas-ingest", Accept: "application/json, application/atom+xml, text/xml", ...headers },
    redirect: "follow",
  });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response;
}

function text(xml, tag) {
  const match = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  return match ? match[1].replace(/<!\[CDATA\[|\]\]>/g, "").replace(/\s+/g, " ").trim() : "";
}

async function arxivPapers() {
  const url = "https://export.arxiv.org/api/query?search_query=cat:cs.RO&sortBy=submittedDate&sortOrder=descending&max_results=24";
  const xml = await (await get(url)).text();
  const entries = xml.split("<entry>").slice(1);
  return entries.map((entry) => {
    const id = text(entry, "id");
    const authors = [...entry.matchAll(/<name>([\s\S]*?)<\/name>/g)].map((match) => match[1].trim()).slice(0, 4);
    return {
      id: id.split("/abs/")[1] || id,
      title: text(entry, "title"),
      url: id.replace("http://", "https://"),
      published: text(entry, "published").slice(0, 10),
      authors,
      category: "cs.RO",
      source: "arXiv",
    };
  }).filter((item) => item.title && item.url.startsWith("https://"));
}

async function catalogRepositories() {
  const resources = JSON.parse(await readFile(new URL("../src/data/resources.json", import.meta.url), "utf8"));
  const seen = new Set();
  const repos = [];
  for (const resource of resources) {
    const url = resource.github_url;
    if (!url || seen.has(url)) continue;
    seen.add(url);
    repos.push({
      id: resource.slug,
      title: resource.title,
      url,
      href: `/resources/${resource.slug}`,
      summary: resource.short_description,
      stars: resource.repository_stars ?? null,
      license: resource.license_spdx || null,
      archived: resource.activity === "archived" || resource.maintenance_status === "archived",
      status: resource.activity || resource.maintenance_status || "recorded",
      pushed: (resource.latest_repository_update || "").slice(0, 10),
      domain: resource.domain_group || resource.primary_domain,
      source: "Catalog GitHub record",
    });
  }
  return repos;
}

async function verify(url) {
  try {
    const response = await fetch(url, { method: "GET", redirect: "follow", headers: { "User-Agent": "roboatlas-ingest" } });
    return response.status >= 200 && response.status < 400;
  } catch {
    return false;
  }
}

const previous = JSON.parse(await readFile(new URL("../src/data/feeds.json", import.meta.url), "utf8"));

const papers = [];
for (const paper of await arxivPapers()) {
  if (await verify(paper.url)) papers.push(paper);
}

const repos = [];
for (const repo of await catalogRepositories()) {
  if (await verify(repo.url)) repos.push(repo);
}

const feeds = {
  checked: CHECKED,
  note: "Public metadata only. Paper abstracts and repository source are not copied. Catalog GitHub records keep the star counts and activity labels already stored on 25 Dec 2026. A paper is kept only when its arXiv URL answered successfully on the check date.",
  papers,
  repositories: repos,
  landmark: previous.landmark || [],
};

await writeFile(new URL("../src/data/feeds.json", import.meta.url), `${JSON.stringify(feeds, null, 2)}\n`);
console.log(`papers ${papers.length} repositories ${repos.length}`);
