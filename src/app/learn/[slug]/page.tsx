import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { PathRoadmap } from "@/components/path-roadmap";
import { ResourceCards } from "@/components/resource-cards";
import { activityLabel, guides, learningPaths, resourcesBySlugs, rosTierLabel } from "@/lib/catalog";

export const instant = false;

export function generateStaticParams() {
  return learningPaths.map((path) => ({ slug: path.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: learningPaths.find((path) => path.slug === slug)?.title || "Track" };
}

export default async function LearningPathPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const path = learningPaths.find((item) => item.slug === slug);
  if (!path) notFound();
  const pathGuides = guides.filter((guide) => path.guide_slugs.includes(guide.slug));
  const pathResources = resourcesBySlugs(path.recommended_resource_slugs);
  const flagged = pathResources.filter((resource) => resource.ros_support_tier === "ros1_only" || resource.activity === "quiet" || resource.use_class === "unverified");

  return (
    <div className="shell py-8">
      <Breadcrumb items={[{ href: "/learn", label: "Learn" }, { label: path.title }]} />
      <header className="border-b border-border pb-5">
        <p className="text-xs font-medium text-muted-foreground">{path.difficulty_level} · {path.estimated_hours} hours</p>
        <h1 className="mt-1 text-[1.75rem] leading-tight">{path.title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{path.description}</p>
        <p className="mt-2 text-sm text-muted-foreground">For {path.target_audience}</p>
      </header>
      <section className="mt-8">
        <h2 className="text-lg">Roadmap</h2>
        <div className="mt-3">
          <PathRoadmap
            slug={path.slug}
            outcomes={path.outcomes}
            simNote="Sim-only: run each node in the recorded simulator before any actuator is enabled."
            hardwareNote="With hardware: repeat the node on the robot only after the sim check matches the frames, limits, and failure notes."
          />
        </div>
      </section>
      {path.capstone ? (
        <section className="mt-8 border border-border p-5">
          <p className="text-xs font-medium text-muted-foreground">Capstone</p>
          <h2 className="mt-1 text-lg">{path.capstone.title}</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{path.capstone.deliverable}</p>
          <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm">
            {path.capstone.verification_criteria.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <Link href="/workbench?tool=inertia" className="text-primary hover:underline">Check inertia on the workbench</Link>
            <Link href="/workbench?tool=tftree" className="text-primary hover:underline">Inspect a TF tree</Link>
            <Link href="/labs/ground" className="text-primary hover:underline">Open a 3D bay</Link>
          </div>
        </section>
      ) : null}
      <section className="mt-8">
        <h2 className="text-lg">Guides</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">
          {pathGuides.map((guide) => (
            <li key={guide.slug}>
              <Link href={`/guides/${guide.slug}`} className="text-primary hover:underline">{guide.title}</Link>
              <span className="text-muted-foreground"> — {guide.summary}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-8 pb-6">
        <h2 className="text-lg">Packages on this track</h2>
        {flagged.length ? (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {flagged.map((resource) => (
              <li key={resource.slug}>
                {resource.title}: {rosTierLabel(resource.ros_support_tier)} · {activityLabel(resource)}. Check this before you treat it as the default package on the track.
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-3">
          <ResourceCards resources={pathResources} />
        </div>
      </section>
    </div>
  );
}
