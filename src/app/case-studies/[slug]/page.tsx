import Link from "next/link";
import { notFound } from "next/navigation";
import { caseGroup, caseStudies, resourcesBySlugs } from "@/lib/catalog";

export const instant = false;

export function generateStaticParams() {
  return caseStudies.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: caseStudies.find((item) => item.slug === slug)?.title || "Case study" };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = caseStudies.find((entry) => entry.slug === slug);
  if (!item) notFound();

  return (
    <div className="shell py-10">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-brass">{item.code}</p>
      <h1 className="mt-2 max-w-4xl text-4xl sm:text-5xl">{item.title}</h1>
      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="panel p-5"><h2 className="text-xl">Symptom</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.symptom}</p></div>
        <div className="panel p-5"><h2 className="text-xl">Root cause</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.root_cause}</p></div>
      </section>
      <section className="panel mt-4 p-6">
        <h2 className="text-2xl">Resolution</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6">
          {item.resolution_steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <p className="mt-4 text-sm text-muted-foreground">{item.metrics_verified}</p>
        <div className="mt-4 flex flex-wrap gap-4">
          <Link href={item.workbench_tool_href.replace("/workbench/?", "/workbench?")} className="text-sm text-brass">{item.workbench_tool_label}</Link>
          {caseGroup(item.domain) !== "shared" ? (
            <Link href={`/labs/${caseGroup(item.domain)}`} className="text-sm text-brass">Open the matching 3D bay</Link>
          ) : (
            <Link href="/labs/humanoids" className="text-sm text-brass">Open the humanoid 3D bay</Link>
          )}
          {caseGroup(item.domain) !== "shared" ? (
            <Link href={`/domains/${caseGroup(item.domain)}`} className="text-sm text-brass">Open the domain briefing</Link>
          ) : (
            <Link href="/domains" className="text-sm text-brass">Open the domain briefings</Link>
          )}
        </div>
      </section>
      <div className="mt-6 flex flex-wrap gap-2">
        {resourcesBySlugs(item.related_resource_slugs).map((resource) => (
          <Link key={resource.slug} href={`/resources/${resource.slug}`} className="rounded-full border border-border px-3 py-1.5 text-sm">{resource.title}</Link>
        ))}
      </div>
    </div>
  );
}
