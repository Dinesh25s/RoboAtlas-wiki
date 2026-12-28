import libraryJson from "@/data/library.json";
import { domains, getResource, learningPaths, resources, type Domain, type LearningPath, type Resource } from "@/lib/catalog";

export const PATH_ORDER = [
  "starting-with-robotic-simulation",
  "getting-started-with-ros2",
  "autonomous-mobile-robotics-with-nav2",
  "building-an-autonomous-uav-with-px4",
  "ai-and-computer-vision-for-robotics",
  "learning-slam-and-localization",
  "embodied-ai-and-vla-policies",
  "underwater-and-space-autonomy",
] as const;

export type LibraryBook = Domain["books"][number] & {
  domainSlug: string;
  domainLabel: string;
};

export type LibraryCourse = Domain["courses"][number] & {
  domainSlug: string;
  domainLabel: string;
};

export type LibraryTopicId =
  | "foundations"
  | "math"
  | "courses"
  | "docs"
  | "simulators"
  | "projects"
  | "books"
  | "directories"
  | "training"
  | "communities";

export type LibraryItem = {
  id: string;
  topic: LibraryTopicId;
  title: string;
  provider: string;
  url: string;
  access: string;
  note: string;
  href?: string;
};

export const LIBRARY_CHECKED = libraryJson.checked;
export const LIBRARY_TOPICS = [
  ...libraryJson.topics.slice(0, 4),
  { id: "simulators", label: "Simulators" },
  ...libraryJson.topics.slice(4),
] as Array<{ id: LibraryTopicId; label: string }>;

const STARTER_SLUGS = ["turtlebot-4", "linorobot2", "articulated-robotics", "nasa-jpl-open-source-rover"] as const;

export function orderedPaths(): LearningPath[] {
  const rank = new Map<string, number>(PATH_ORDER.map((slug, index) => [slug, index]));
  return [...learningPaths].sort((a, b) => (rank.get(a.slug) ?? 99) - (rank.get(b.slug) ?? 99));
}

export function catalogSimulators(): Resource[] {
  return resources.filter((resource) => resource.resource_type === "simulator");
}

export function catalogBooks(): LibraryBook[] {
  return domains.flatMap((domain) =>
    (domain.books || []).map((book) => ({
      ...book,
      domainSlug: domain.slug,
      domainLabel: domain.shortLabel,
    })),
  );
}

export function catalogCourses(): LibraryCourse[] {
  return domains.flatMap((domain) =>
    (domain.courses || []).map((course) => ({
      ...course,
      domainSlug: domain.slug,
      domainLabel: domain.shortLabel,
    })),
  );
}

function catalogItem(resource: Resource, topic: LibraryTopicId): LibraryItem {
  return {
    id: `catalog-${resource.slug}`,
    topic,
    title: resource.title,
    provider: "RoboAtlas catalog",
    url: resource.documentation_url || resource.source_url || `/resources/${resource.slug}`,
    href: `/resources/${resource.slug}`,
    access: resource.license_spdx || "See catalog record",
    note: resource.short_description,
  };
}

export function libraryItems(): LibraryItem[] {
  const recorded = libraryJson.items as LibraryItem[];
  const seen = new Set(recorded.map((item) => item.url));
  const extras: LibraryItem[] = [];

  for (const resource of catalogSimulators()) {
    const item = catalogItem(resource, "simulators");
    extras.push(item);
  }

  for (const slug of STARTER_SLUGS) {
    const resource = getResource(slug);
    if (!resource) continue;
    const item = catalogItem(resource, "projects");
    if (!seen.has(item.url)) extras.push(item);
  }

  for (const course of catalogCourses()) {
    if (!course.url || seen.has(course.url)) continue;
    seen.add(course.url);
    extras.push({
      id: `course-${course.domainSlug}-${course.title}`,
      topic: "courses",
      title: course.title,
      provider: course.institution,
      url: course.url,
      href: `/domains/${course.domainSlug}`,
      access: "Course page",
      note: course.note,
    });
  }

  for (const book of catalogBooks()) {
    const url = "url" in book && typeof book.url === "string" ? book.url : "companionUrl" in book && typeof book.companionUrl === "string" ? book.companionUrl : "";
    if (!url || seen.has(url)) continue;
    seen.add(url);
    extras.push({
      id: `book-${book.domainSlug}-${book.title}`,
      topic: "books",
      title: book.title,
      provider: book.authors,
      url,
      href: `/domains/${book.domainSlug}`,
      access: book.accessType,
      note: book.note,
    });
  }

  return [...recorded, ...extras];
}

export const START_STEPS = [
  {
    n: "01",
    title: "Learn the software tools",
    detail: "Linux or WSL, Git, and Python first. Add C++ and Docker when you start reading robot packages. The library keeps the official starting pages.",
    href: "/library#foundations",
    label: "Open the foundations list",
  },
  {
    n: "02",
    title: "Get enough math to read a tutorial",
    detail: "Linear algebra, frames, and units. REP-103 and REP-105 matter as soon as a pose leaves one node.",
    href: "/library#math",
    label: "Open the math list",
  },
  {
    n: "03",
    title: "Pair the software",
    detail: "Check ROS 2, Ubuntu, Gazebo, and JetPack together before you install anything. Ended releases stay marked.",
    href: "/workbench?tool=compat",
    label: "Open the compatibility matrix",
  },
  {
    n: "04",
    title: "Practise in a simulator",
    detail: "Run the workflow on a recorded simulator before hardware. Gazebo and Webots suit ROS 2 sensor worlds. MuJoCo suits contact and learning. Isaac Sim needs its NVIDIA runtime terms.",
    href: "/learn/starting-with-robotic-simulation",
    label: "Open the simulation track",
  },
  {
    n: "05",
    title: "Learn ROS 2 frames and models",
    detail: "Nodes, topics, REP-103 / REP-105 frames, and a URDF you can inspect. New work starts on a supported ROS 2 release.",
    href: "/learn/getting-started-with-ros2",
    label: "Open the ROS 2 track",
  },
  {
    n: "06",
    title: "Finish one course and one demo",
    detail: "Pick one university or academy course, then reproduce one documented demo: ROS 2 tutorials, Articulated Robotics, TurtleBot 4, or Gazebo.",
    href: "/collections/beginner-robotics-engineering-starter-kit",
    label: "Open the beginner kit",
  },
  {
    n: "07",
    title: "Pick a robot domain and size the hardware",
    detail: "Ground, air, water, space, or humanoids. Read the failure mode, then use the local workbench before a bring-up day.",
    href: "/domains",
    label: "Open the domain atlas",
  },
] as const;

export const START_FAQ = [
  {
    q: "Where should a beginner start?",
    a: "Learn Linux, Git, and Python, get enough linear algebra to read a tutorial, pair a supported ROS 2 release, practise in a simulator, finish one course, then reproduce one documented demo. Buy hardware after that simulated workflow runs.",
  },
  {
    q: "Should I learn ROS 1 or ROS 2?",
    a: "Start with ROS 2. ROS 1 Noetic ended in May 2025. Use ROS 1 records only when a course or legacy stack still depends on them. New work is pointed at Jazzy or Lyrical.",
  },
  {
    q: "Which simulator should I try first?",
    a: "Gazebo is the usual ROS 2 and PX4 sensor world. Webots ships ready robot models. MuJoCo is the contact and learning engine. Isaac Sim fits NVIDIA workflows, and its runtime license is separate from the Apache-2.0 code note on the catalog record.",
  },
  {
    q: "Do I need a robot to use this site?",
    a: "No. The catalog, learning tracks, library, 3D bays, and workbench run in the browser. Hardware notes stay on each stack page. Planning figures are estimates.",
  },
  {
    q: "What does L1 · Doc-Checked mean?",
    a: "The catalog checked upstream metadata: license text, ROS notes, and repository activity. Human verification dates are empty, so this edition does not claim a sim, CI, or hardware trial.",
  },
  {
    q: "Are the books and courses free?",
    a: "Some records are open texts or open PDFs. Others are publisher editions or paid courses. Check the destination page for access terms before you rely on a download.",
  },
  {
    q: "Do uploaded files leave this browser?",
    a: "No. URDF checks, saved stacks, and path progress stay in this browser. Invalid calculator inputs show an error and hide the result.",
  },
] as const;
