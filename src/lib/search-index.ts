import { COMPAT_ROWS } from "@/lib/compat";
import { learningPaths, resources, searchResources } from "@/lib/catalog";
import { atlasDomains } from "@/lib/atlas";
import { shelfBooks } from "@/lib/books";
import { landmarkPapers, wikiPapers, wikiRepositories } from "@/lib/feeds";
import { labRecipes } from "@/lib/lab";
import { libraryItems } from "@/lib/library";

export type SearchHit = {
  href: string;
  title: string;
  detail: string;
  kind: string;
};

const TOOLS: SearchHit[] = [
  { href: "/tools?tool=compat", title: "ROS 2 compatibility matrix", detail: "Ubuntu, Gazebo, JetPack, and a Dockerfile", kind: "Tool" },
  { href: "/tools?tool=urdf", title: "URDF / Xacro sanity check", detail: "Inertia, mesh scale, and joint-tree checks in the browser", kind: "Tool" },
  { href: "/tools?tool=qos", title: "DDS / QoS config generator", detail: "CycloneDDS, Fast DDS, and Zenoh presets", kind: "Tool" },
  { href: "/tools?tool=drive", title: "Drive, torque, and battery sizing", detail: "Slope, rolling resistance, gearbox, and 85% depth of discharge", kind: "Tool" },
  { href: "/tools?tool=quaternion", title: "Pose converter", detail: "Quaternion and NED/ENU conversion", kind: "Tool" },
  { href: "/tools?tool=inertia", title: "Inertia calculator", detail: "Box, cylinder, and sphere inertia", kind: "Tool" },
  { href: "/tools?tool=bandwidth", title: "Sensor bandwidth", detail: "Topic rate against link capacity", kind: "Tool" },
  { href: "/tools?tool=diffdrive", title: "Differential drive", detail: "Wheel speed and saturation", kind: "Tool" },
  { href: "/tools?tool=uav", title: "UAV thrust and hover", detail: "Thrust-to-weight and hover time", kind: "Tool" },
  { href: "/tools?tool=costmap", title: "Nav2 costmap", detail: "Inflation against the footprint", kind: "Tool" },
  { href: "/tools?tool=pid", title: "PID tuner", detail: "Tune a second-order plant and watch overshoot settle", kind: "Tool" },
  { href: "/compare", title: "Compare stacks", detail: "License, ROS, hardware notes, and activity", kind: "Tool" },
  { href: "/start", title: "Start path", detail: "Foundations, simulator, ROS 2, one demo, then a domain", kind: "Page" },
  { href: "/library", title: "Resource library", detail: "Courses, official docs, simulators, books, and starter projects", kind: "Page" },
  { href: "/wiki", title: "Robotics wiki", detail: "Domains, stacks, papers, and GitHub records", kind: "Page" },
  { href: "/wiki/papers", title: "Research papers", detail: "Landmark papers, then recent arXiv cs.RO titles", kind: "Page" },
  { href: "/wiki/papers/landmark", title: "Landmark papers", detail: "Foundational robotics papers, separate from the daily feed", kind: "Page" },
  { href: "/lab", title: "RoboAtlas Lab", detail: "Build recipes, 3D bays, and workbench tools", kind: "Page" },
  { href: "/wiki/projects", title: "Open-source projects", detail: "Catalog GitHub records", kind: "Page" },
  { href: "/catalog", title: "RoboAtlas catalog", detail: "Maintained stacks, books, courses, and papers", kind: "Page" },
  { href: "/open-source", title: "Open source", detail: "MIT code and CC BY-SA catalog", kind: "Page" },
  { href: "/support", title: "Support the wiki", detail: "Buy Me a Coffee and keep the catalog free", kind: "Page" },
  { href: "/changelog", title: "Changelog", detail: "Verified stacks, EOL matrix, and workbench tools", kind: "Page" },
];

export function searchHub(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  const stacks = searchResources(query).slice(0, q ? 8 : 6).map((resource) => ({
    href: `/resources/${resource.slug}`,
    title: resource.title,
    detail: resource.short_description,
    kind: "Stack",
  }));
  if (!q) return [...TOOLS.slice(0, 4), ...stacks];

  const exactStacks = stacks.filter((hit) => hit.title.toLowerCase().includes(q) || hit.href.toLowerCase().includes(q));
  const otherStacks = stacks.filter((hit) => !exactStacks.includes(hit));

  const domainHits = atlasDomains()
    .filter((domain) => `${domain.name} ${domain.shortLabel} ${domain.tagline} ${domain.deck}`.toLowerCase().includes(q))
    .map((domain) => ({
      href: `/domains/${domain.slug}`,
      title: domain.name,
      detail: domain.tagline,
      kind: "Domain",
    }));
  const bookHits = shelfBooks
    .filter((book) => `${book.title} ${book.authors.join(" ")} ${book.topics.join(" ")} ${book.license}`.toLowerCase().includes(q))
    .slice(0, 4)
    .map((book) => ({
      href: `/library/${book.id}`,
      title: book.title,
      detail: `${book.authors.join(", ")} · ${book.license}`,
      kind: "Book",
    }));
  const pathHits = learningPaths
    .filter((path) => `${path.title} ${path.description} ${path.target_audience}`.toLowerCase().includes(q))
    .map((path) => ({
      href: `/learn/${path.slug}`,
      title: path.title,
      detail: path.description,
      kind: "Path",
    }));
  const toolHits = TOOLS.filter((item) => `${item.title} ${item.detail}`.toLowerCase().includes(q));
  const libraryHits = libraryItems()
    .filter((item) => `${item.title} ${item.provider} ${item.note}`.toLowerCase().includes(q))
    .slice(0, 4)
    .map((item) => ({
      href: item.href || `/library?q=${encodeURIComponent(item.title)}#${item.topic}`,
      title: item.title,
      detail: item.note,
      kind: "Library",
    }));
  const compatHits = COMPAT_ROWS.filter((row) => `${row.ros} ${row.ubuntu} ${row.gazebo} ${row.jetson} ${row.eol}`.toLowerCase().includes(q)).map((row) => ({
    href: `/tools?tool=compat&distro=${row.id}`,
    title: row.ros,
    detail: `${row.ubuntu} · ${row.gazebo} · EOL ${row.eol}`,
    kind: "Matrix",
  }));
  const landmarkHits = landmarkPapers
    .filter((paper) => `${paper.title} ${paper.authors.join(" ")} ${paper.id} ${paper.why || ""}`.toLowerCase().includes(q))
    .slice(0, 3)
    .map((paper) => ({
      href: "/wiki/papers/landmark",
      title: paper.title,
      detail: paper.why || `${paper.published} · ${paper.authors.join(", ")}`,
      kind: "Landmark",
    }));
  const paperHits = wikiPapers
    .filter((paper) => `${paper.title} ${paper.authors.join(" ")} ${paper.id}`.toLowerCase().includes(q))
    .slice(0, 3)
    .map((paper) => ({
      href: "/wiki/papers",
      title: paper.title,
      detail: `${paper.published} · ${paper.authors.join(", ")}`,
      kind: "Paper",
    }));
  const recipeHits = labRecipes
    .filter((recipe) => `${recipe.title} ${recipe.goal} ${recipe.summary} ${recipe.stackIds.join(" ")}`.toLowerCase().includes(q))
    .slice(0, 3)
    .map((recipe) => ({
      href: `/lab/${recipe.id}`,
      title: recipe.title,
      detail: recipe.summary,
      kind: "Lab",
    }));
  const projectHits = wikiRepositories
    .filter((repo) => `${repo.title} ${repo.summary} ${repo.url}`.toLowerCase().includes(q))
    .slice(0, 3)
    .map((repo) => ({
      href: repo.href,
      title: repo.title,
      detail: repo.summary,
      kind: "Project",
    }));

  return [...bookHits, ...exactStacks, ...toolHits, ...domainHits, ...libraryHits, ...recipeHits, ...landmarkHits, ...paperHits, ...projectHits, ...compatHits, ...pathHits, ...otherStacks].slice(0, 12);
}

export type SearchGroup = {
  label: string;
  hits: SearchHit[];
};

export function searchHubGroups(query: string): SearchGroup[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const groups: SearchGroup[] = [
    {
      label: "Stacks",
      hits: searchResources(query).slice(0, 6).map((resource) => ({
        href: `/resources/${resource.slug}`,
        title: resource.title,
        detail: resource.short_description,
        kind: "Stack",
      })),
    },
    {
      label: "Books",
      hits: shelfBooks
        .filter((book) => `${book.title} ${book.authors.join(" ")} ${book.topics.join(" ")}`.toLowerCase().includes(q))
        .slice(0, 6)
        .map((book) => ({
          href: `/library/${book.id}`,
          title: book.title,
          detail: `${book.authors.join(", ")} · ${book.license}`,
          kind: "Book",
        })),
    },
    {
      label: "Library",
      hits: libraryItems()
        .filter((item) => `${item.title} ${item.provider} ${item.note}`.toLowerCase().includes(q))
        .slice(0, 6)
        .map((item) => ({
          href: item.href || `/library?q=${encodeURIComponent(item.title)}#${item.topic}`,
          title: item.title,
          detail: item.note,
          kind: "Library",
        })),
    },
    {
      label: "Paths",
      hits: learningPaths
        .filter((path) => `${path.title} ${path.description} ${path.target_audience}`.toLowerCase().includes(q))
        .slice(0, 6)
        .map((path) => ({
          href: `/learn/${path.slug}`,
          title: path.title,
          detail: path.description,
          kind: "Path",
        })),
    },
    {
      label: "Lab",
      hits: labRecipes
        .filter((recipe) => `${recipe.title} ${recipe.goal} ${recipe.summary} ${recipe.stackIds.join(" ")}`.toLowerCase().includes(q))
        .slice(0, 6)
        .map((recipe) => ({
          href: `/lab/${recipe.id}`,
          title: recipe.title,
          detail: recipe.summary,
          kind: "Lab",
        })),
    },
    {
      label: "Landmark papers",
      hits: landmarkPapers
        .filter((paper) => `${paper.title} ${paper.authors.join(" ")} ${paper.id} ${paper.why || ""}`.toLowerCase().includes(q))
        .slice(0, 6)
        .map((paper) => ({
          href: "/wiki/papers/landmark",
          title: paper.title,
          detail: paper.why || `${paper.published} · ${paper.authors.join(", ")}`,
          kind: "Landmark",
        })),
    },
    {
      label: "Papers",
      hits: wikiPapers
        .filter((paper) => `${paper.title} ${paper.authors.join(" ")} ${paper.id}`.toLowerCase().includes(q))
        .slice(0, 6)
        .map((paper) => ({
          href: paper.url,
          title: paper.title,
          detail: `${paper.published} · ${paper.authors.join(", ")}`,
          kind: "Paper",
        })),
    },
  ];
  return groups.filter((group) => group.hits.length > 0);
}

export const STACK_COUNT = resources.length;
