import { notFound } from "next/navigation";
import { ResourceCard } from "@/components/resource-card";
import { collections, resourcesBySlugs } from "@/lib/catalog";

export const instant = false;

export function generateStaticParams() {
  return collections.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: collections.find((item) => item.slug === slug)?.title || "Collection" };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = collections.find((entry) => entry.slug === slug);
  if (!item) notFound();
  const list = resourcesBySlugs(item.resource_slugs);
  const notes = (item.curator_notes || {}) as Record<string, string | undefined>;

  return (
    <div className="shell py-10">
      <h1 className="text-4xl sm:text-5xl">{item.title}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{item.subtitle}</p>
      <p className="mt-4 max-w-3xl leading-7">{item.editorial_intro}</p>
      <p className="mt-3 text-sm text-muted-foreground">{item.target_audience}</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {list.map((resource) => (
          <div key={resource.slug}>
            <ResourceCard resource={resource} />
            {notes[resource.slug] ? (
              <p className="mt-2 px-1 text-sm text-muted-foreground">{notes[resource.slug]}</p>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
