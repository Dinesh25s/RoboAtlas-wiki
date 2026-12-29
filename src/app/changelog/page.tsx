import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { PageIntro } from "@/components/page-intro";
import { resources } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/site";
import { MATRIX_SYNC } from "@/lib/trust";

export const metadata = { title: "Changelog" };

const ENTRIES = [
  {
    date: "2026-12-29",
    title: "Landmark papers and Lab recipes",
    items: [
      "The catalog now records 12 landmark papers, kept apart from the daily recent-papers feed.",
      "The wiki adds a Landmark papers view, with a one-line reason each paper matters and links to related stacks.",
      "Lab adds six build recipes, a bill of materials with planning totals, and links into the existing 3D bays and workbench tools.",
      "The header now includes Lab.",
    ],
  },
  {
    date: "2026-12-29",
    title: "Catalog fill and browse redesign",
    items: [
      "The catalog now holds 191 stacks, with the 29 Dec 2026 check date.",
      "The header is Catalog, Domains, Learn, Tools, and About, with search and a saved count.",
      "The catalog browser uses cards, domain counts, and grouped search results.",
    ],
  },
  {
    date: "2026-12-25",
    title: "Maintained catalog",
    items: [
      "Added /catalog, the maintained RoboAtlas list of stacks, books, courses, library records, and papers.",
      "RoboAtlas is kept as its own maintained list, separate from the SARISA Robotics repository.",
      "The RoboAtlas list is published at https://github.com/Dinesh25s/RoboAtlas and linked from the wiki.",
      "RoboAtlas lists Sai Dinesh Sarisa and SARISA Robotics as contributors.",
    ],
  },
  {
    date: "2026-12-25",
    title: "RoboAtlas open wiki",
    items: [
      "Renamed the site to RoboAtlas, with the tagline all robotics in one place.",
      "Added /wiki, /wiki/papers, and /wiki/projects. Papers come from the public arXiv cs.RO feed. Project rows keep the catalog GitHub records.",
      "Added MIT and CC BY-SA 4.0 licenses, contributing notes, /open-source, and /support.",
      "The 98 catalog stacks, workbench tools, compare page, and learning paths stay in place.",
    ],
  },
  {
    date: "2026-12-25",
    title: "Start path and resource library",
    items: [
      "Added /start: foundations, math, compatibility, simulator, ROS 2, one course and demo, then a domain.",
      "Added /library with foundations, math, courses, official docs, simulators, starter projects, books, directories, and labeled paid training.",
      "Library links were checked on 25 Dec 2026. Publisher pages that blocked an automated check stay marked. Paid courses are labeled and are not courses published by this wiki.",
    ],
  },
  {
    date: "2026-12-25",
    title: "Decision hub edition",
    items: [
      `${resources.length} catalog stacks kept, each marked L1 · Doc-Checked. No stack in this edition has a recorded sim, CI, or hardware trial.`,
      "ROS 2 Lyrical, Jazzy, Humble, Kilted, and ROS 1 Noetic rows added to the compatibility matrix, with Gazebo and JetPack pairings.",
      "EOL flags: ROS 1 Noetic May 2025, Gazebo Classic 11 29 Jan 2025, ROS 2 Kilted 30 Nov 2026, Gazebo Ionic December 2026.",
      "Workbench gained the compatibility Dockerfile generator, URDF/Xacro sanity check, DDS/QoS generator, and drive/battery sizing calculator.",
      "Learning paths now keep Not started / In progress / Done in this browser, with a sim-only or hardware toggle.",
      "Changelog, sitemap, robots.txt, llms.txt, and hub-index.json added for this edition.",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <div className="shell py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TechArticle",
          headline: "RoboAtlas changelog",
          dateModified: MATRIX_SYNC,
          url: absoluteUrl("/changelog"),
        }}
      />
      <PageIntro kicker={`Matrix sync ${MATRIX_SYNC}`} title="Changelog">
        Newly checked stacks, EOL matrix updates, and workbench tools. Dates are the catalog check, not a hardware trial.
      </PageIntro>
      {ENTRIES.map((entry) => (
        <section key={entry.date} className="mt-8">
          <p className="font-mono text-xs text-muted-foreground">{entry.date}</p>
          <h2 className="mt-1 text-lg">{entry.title}</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6">
            {entry.items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      ))}
      <p className="mt-8 pb-6 text-sm">
        <Link href="/about" className="text-primary hover:underline">Read the verification notes</Link>
      </p>
    </div>
  );
}
