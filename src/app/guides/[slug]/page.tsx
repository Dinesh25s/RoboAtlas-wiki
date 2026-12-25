import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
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
    <article className="shell py-8">
      <Breadcrumb items={[{ href: "/learn", label: "Learn" }, { label: guide.title }]} />
      <header className="border-b border-border pb-5">
        <p className="text-xs font-medium text-muted-foreground">{guide.difficulty_level} · {guide.estimated_minutes} minutes</p>
        <h1 className="mt-1 max-w-4xl text-[1.75rem] leading-tight">{guide.title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{guide.summary}</p>
      </header>
      <p className="mt-6 text-sm font-medium">Prerequisites</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
        {guide.prerequisites.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <div className="mt-8 max-w-3xl">
        <GuideMarkdown source={guide.content_markdown} />
      </div>
      {guide.learning_path_slug ? (
        <Link href={`/learn/${guide.learning_path_slug}`} className="mt-6 inline-block text-sm text-primary hover:underline">Back to the learning path</Link>
      ) : null}
      <section className="mt-8">
        <h2 className="text-lg">Check next</h2>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <Link href="/workbench" className="text-primary hover:underline">Open the workbench</Link>
          <Link href="/labs/ground" className="text-primary hover:underline">Open the 3D bays</Link>
          <Link href="/case-studies" className="text-primary hover:underline">Read a field case</Link>
        </div>
      </section>
      <section className="mt-8 pb-6">
        <h2 className="text-lg">Related stacks</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
          {related.map((resource) => (
            <li key={resource.slug}>
              <Link href={`/resources/${resource.slug}`} className="text-primary hover:underline">{resource.title}</Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
