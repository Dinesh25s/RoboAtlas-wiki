import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { ResourceTable } from "@/components/resource-table";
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
  const noted = list.filter((resource) => notes[resource.slug]);

  return (
    <div className="shell py-8">
      <Breadcrumb items={[{ href: "/collections", label: "Collections" }, { label: item.title }]} />
      <header className="border-b border-border pb-5">
        <h1 className="text-[1.75rem] leading-tight">{item.title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">{item.subtitle}</p>
        <p className="mt-3 max-w-3xl text-sm leading-6">{item.editorial_intro}</p>
        <p className="mt-2 text-sm text-muted-foreground">{item.target_audience}</p>
      </header>
      {noted.length ? (
        <ul className="mt-6 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          {noted.map((resource) => (
            <li key={resource.slug}><span className="font-medium text-foreground">{resource.title}.</span> {notes[resource.slug]}</li>
          ))}
        </ul>
      ) : null}
      <div className="mt-6 pb-6">
        <ResourceTable resources={list} />
      </div>
    </div>
  );
}
