import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideMarkdown } from "@/lib/markdown";
import { guides, resourcesBySlugs } from "@/lib/catalog";

export const instant = false;

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: guides.find((guide) => guide.slug === slug)?.title || "Guide" };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) notFound();
  const related = resourcesBySlugs(guide.related_resource_slugs);

  return (
    <article className="shell py-10">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-brass">{guide.difficulty_level} · {guide.estimated_minutes} minutes</p>
      <h1 className="mt-2 max-w-4xl text-4xl sm:text-5xl">{guide.title}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-muted-foreground">{guide.summary}</p>
      <p className="mt-6 text-sm font-medium">Prerequisites</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {guide.prerequisites.map((item) => (
          <span key={item} className="rounded-full border border-border px-3 py-1 text-xs">{item}</span>
        ))}
      </div>
      <div className="panel mt-8 p-6 sm:p-8">
        <GuideMarkdown source={guide.content_markdown} />
      </div>
      {guide.learning_path_slug ? (
        <Link href={`/learn/${guide.learning_path_slug}`} className="mt-6 inline-block text-sm text-brass">Back to the learning path</Link>
      ) : null}
      <section className="mt-8">
        <h2 className="text-2xl">Check next</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/workbench" className="text-sm text-brass">Open the workbench</Link>
          <Link href="/labs/ground" className="text-sm text-brass">Open the 3D bays</Link>
          <Link href="/case-studies" className="text-sm text-brass">Read a field case</Link>
        </div>
      </section>
      <section className="mt-8">
        <h2 className="text-2xl">Related stacks</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {related.map((resource) => (
            <Link key={resource.slug} href={`/resources/${resource.slug}`} className="rounded-full border border-border px-3 py-1.5 text-sm">
              {resource.title}
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
