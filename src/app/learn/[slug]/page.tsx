import Link from "next/link";
import { notFound } from "next/navigation";
import { MilestoneList } from "@/components/milestone-list";
import { ResourceCard } from "@/components/resource-card";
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

  return (
    <div className="shell py-10">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-brass">{path.difficulty_level} · {path.estimated_hours} hours</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">{path.title}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-muted-foreground">{path.description}</p>
      <p className="mt-3 text-sm text-muted-foreground">For {path.target_audience}</p>
      <section className="mt-8">
        <h2 className="text-2xl">Milestones</h2>
        <MilestoneList slug={path.slug} outcomes={path.outcomes} />
      </section>
      {path.capstone ? (
        <section className="panel mt-8 p-6">
          <p className="font-mono text-xs uppercase text-brass">Capstone</p>
          <h2 className="mt-2 text-2xl">{path.capstone.title}</h2>
          <p className="mt-3 leading-7 text-muted-foreground">{path.capstone.deliverable}</p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm">
            {path.capstone.verification_criteria.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <div className="mt-4 flex flex-wrap gap-4">
            <Link href="/workbench?tool=inertia" className="text-sm text-brass">Check inertia on the workbench</Link>
            <Link href="/workbench?tool=tftree" className="text-sm text-brass">Inspect a TF tree</Link>
            <Link href="/labs/ground" className="text-sm text-brass">Open a 3D bay</Link>
          </div>
        </section>
      ) : null}
      <section className="mt-8">
        <h2 className="text-2xl">Guides</h2>
        <div className="mt-4 grid gap-3">
          {pathGuides.map((guide) => (
            <Link key={guide.slug} href={`/guides/${guide.slug}`} className="panel p-4">
              <h3 className="text-xl">{guide.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{guide.summary}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="mt-8">
        <h2 className="text-2xl">Packages on this track</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {pathResources.map((resource) => (
            <div key={resource.slug} className="space-y-2">
              <ResourceCard resource={resource} />
              {resource.ros_support_tier === "ros1_only" || resource.activity === "quiet" || resource.use_class === "unverified" ? (
                <p className="px-1 text-sm text-brass">
                  {rosTierLabel(resource.ros_support_tier)} · {activityLabel(resource)}. Check this before you treat it as the default package on the track.
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
