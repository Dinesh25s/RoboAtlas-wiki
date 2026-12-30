import {
  domains,
  guides,
  learningPaths,
  resources,
  type Domain,
  type Guide,
  type LearningPath,
  type Resource,
} from "@/lib/catalog";
import { landmarkPapers, wikiPapers, type LandmarkPaper, type WikiPaper } from "@/lib/feeds";
import { labRecipes, type LabRecipe } from "@/lib/lab";
import { booksForDomain, type ShelfBook } from "@/lib/books";

export type AtlasDomain = {
  slug: string;
  name: string;
  shortLabel: string;
  code: string;
  tagline: string;
  deck: string;
  accent: string;
};

const CORE: AtlasDomain = {
  slug: "core-stack",
  name: "Core stack",
  shortLabel: "Core",
  code: "ROS · SIM · PERCEPTION",
  tagline: "Shared middleware, simulation, perception, and control packages.",
  deck: "The common software every robot domain borrows: ROS 2, simulators, perception libraries, control, and learning stacks.",
  accent: "#4b5563",
};

const ACCENTS: Record<string, string> = {
  ground: "#4d6a45",
  air: "#3d6f8c",
  water: "#1f6f78",
  space: "#3d4a7a",
  humanoids: "#8a4b3a",
  "core-stack": "#4b5563",
};

export function atlasDomains(): AtlasDomain[] {
  const physical = domains.map((domain) => ({
    slug: domain.slug,
    name: domain.name,
    shortLabel: domain.shortLabel,
    code: domain.code,
    tagline: domain.tagline,
    deck: domain.deck,
    accent: ACCENTS[domain.slug] || "#4b5563",
  }));
  return [CORE, ...physical];
}

export function getAtlasDomain(slug: string) {
  return atlasDomains().find((domain) => domain.slug === slug);
}

export function physicalDomain(slug: string): Domain | undefined {
  return domains.find((domain) => domain.slug === slug);
}

export function stacksForDomain(slug: string): Resource[] {
  return resources.filter((resource) => resource.domain_group === slug);
}

const PATHS_BY_DOMAIN: Record<string, string[]> = {
  "core-stack": [
    "getting-started-with-ros2",
    "starting-with-robotic-simulation",
    "learning-slam-and-localization",
    "ai-and-computer-vision-for-robotics",
    "embodied-ai-and-vla-policies",
  ],
  ground: ["autonomous-mobile-robotics-with-nav2", "learning-slam-and-localization", "getting-started-with-ros2"],
  air: ["building-an-autonomous-uav-with-px4", "starting-with-robotic-simulation"],
  water: ["underwater-and-space-autonomy", "starting-with-robotic-simulation"],
  space: ["underwater-and-space-autonomy", "getting-started-with-ros2"],
  humanoids: ["embodied-ai-and-vla-policies", "ai-and-computer-vision-for-robotics", "starting-with-robotic-simulation"],
};

const GUIDE_DOMAIN: Record<string, string[]> = {
  middleware: ["core-stack"],
  simulation: ["core-stack", "ground", "air", "water", "space", "humanoids"],
  mobile_robotics: ["ground"],
  aerial_robotics: ["air"],
  ai_perception: ["core-stack", "humanoids", "air"],
};

export function pathsForDomain(slug: string): LearningPath[] {
  const ids = new Set(PATHS_BY_DOMAIN[slug] || []);
  return learningPaths.filter((path) => ids.has(path.slug));
}

export function guidesForDomain(slug: string): Guide[] {
  return guides.filter((guide) => (GUIDE_DOMAIN[guide.domain] || []).includes(slug));
}

export function landmarkForDomain(slug: string): LandmarkPaper[] {
  return landmarkPapers.filter((paper) => paper.domain === slug);
}

export function recentPapers(): WikiPaper[] {
  return wikiPapers;
}

export function recipesForDomain(slug: string): LabRecipe[] {
  return labRecipes.filter((recipe) => recipe.domain === slug);
}

export function shelfBooksForDomain(slug: string): ShelfBook[] {
  return booksForDomain(slug);
}

export function domainCounts(slug: string) {
  return {
    stacks: stacksForDomain(slug).length,
    books: shelfBooksForDomain(slug).length,
    papers: landmarkForDomain(slug).length,
    paths: pathsForDomain(slug).length,
    guides: guidesForDomain(slug).length,
    recipes: recipesForDomain(slug).length,
  };
}
