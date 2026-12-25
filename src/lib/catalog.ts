import resourcesJson from "@/data/resources.json";
import domainsJson from "@/data/domains.json";
import learningJson from "@/data/learning.json";
import collectionsJson from "@/data/collections.json";
import architecturesJson from "@/data/architectures.json";
import caseStudiesJson from "@/data/case-studies.json";
import categoriesJson from "@/data/categories.json";
import rosJson from "@/data/ros.json";
import fixesJson from "@/data/fixes.json";

export type Resource = (typeof resourcesJson)[number];
export type Domain = (typeof domainsJson.domains)[number];
export type LearningPath = (typeof learningJson.paths)[number];
export type Guide = (typeof learningJson.guides)[number];
export type Collection = (typeof collectionsJson)[number];
export type Architecture = (typeof architecturesJson)[number];
export type CaseStudy = (typeof caseStudiesJson)[number];
export type Category = (typeof categoriesJson)[number];
export type RosRelease = (typeof rosJson)[number];

export const resources = resourcesJson as Resource[];
export const domains = domainsJson.domains as Domain[];
export const coreStackSlugs = domainsJson.coreStack as string[];
export const learningPaths = learningJson.paths as LearningPath[];
export const guides = learningJson.guides as Guide[];
export const collections = collectionsJson as Collection[];
export const architectures = architecturesJson as Architecture[];
export const caseStudies = caseStudiesJson as CaseStudy[];
export const categories = categoriesJson as Category[];
export const rosReleases = rosJson as RosRelease[];
export const catalogFixes = fixesJson;

export const DOMAIN_IMAGES: Record<string, string> = {
  ground: "/images/robotics/logistics.jpg",
  air: "/images/robotics/drone.jpg",
  water: "/images/robotics/sim-arena.jpg",
  space: "/images/robotics/rover.jpg",
  humanoids: "/images/robotics/humanoid.jpg",
  "core-stack": "/images/robotics/hub.jpg",
};

export const TYPE_LABELS: Record<string, string> = {
  project: "Project",
  software: "Software",
  framework: "Framework",
  library: "Library",
  simulator: "Simulator",
  hardware: "Hardware",
  sensor: "Sensor",
  dataset: "Dataset",
  research_paper: "Research",
  tutorial: "Tutorial",
  course: "Course",
  documentation: "Documentation",
  engineering_tool: "Engineering tool",
};

export const DOMAIN_LABELS: Record<string, string> = {
  mobile_robotics: "Mobile robotics",
  autonomous_ground_vehicles: "Autonomous ground vehicles",
  manipulators: "Manipulators",
  humanoids: "Humanoids",
  aerial_robotics: "Aerial robotics",
  swarm_robotics: "Swarm systems",
  underwater_robotics: "Underwater robotics",
  agricultural_robotics: "Agricultural robotics",
  industrial_robotics: "Industrial robotics",
  space_robotics: "Space robotics",
  simulation: "Simulation",
  ai_perception: "AI and perception",
  hardware_sensors: "Hardware and sensors",
  datasets_research: "Datasets and research",
  learning_guides: "Learning and guides",
  middleware: "Middleware and control",
};

export const USE_LABELS: Record<string, string> = {
  osi: "Open source",
  osi_with_commercial_option: "Open source, commercial option",
  open_content: "Open content",
  restricted: "Restricted",
  restricted_runtime: "Open code, restricted runtime",
  restricted_data: "Open code, restricted data",
  unverified: "Not verified",
};

export function getResource(slug: string) {
  return resources.find((item) => item.slug === slug);
}

export function getDomain(slug: string) {
  return domains.find((item) => item.slug === slug);
}

export function resourcesBySlugs(slugs: string[]) {
  return slugs
    .map((slug) => getResource(slug))
    .filter((item): item is Resource => Boolean(item));
}

export function licenseCounts() {
  const counts: Record<string, number> = {};
  for (const resource of resources) {
    const key = resource.use_class || "unverified";
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

export function formatStars(value: number | null | undefined) {
  if (value == null) return "No public star count";
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "Date not recorded";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date not recorded";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function activityLabel(resource: Resource) {
  if (resource.activity === "no_repo_signal") return "No repository signal";
  if (resource.activity === "quiet") return "Quiet upstream";
  if (resource.activity === "maintained") return "Maintained";
  if (resource.activity === "active") return "Active";
  return "Status unknown";
}

export function searchResources(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return resources;
  return resources.filter((resource) => {
    const haystack = [
      resource.title,
      resource.short_description,
      resource.github_id,
      resource.license_spdx,
      resource.primary_domain,
      resource.resource_type,
      ...(resource.tags || []),
      ...(resource.frameworks || []),
      ...(resource.supported_ros_distributions || []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}
