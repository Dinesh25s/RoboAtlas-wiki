import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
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
  const group = caseGroup(item.domain);

  return (
    <div className="shell py-8">
      <Breadcrumb items={[{ href: "/case-studies", label: "Case studies" }, { label: item.code }]} />
      <header className="border-b border-border pb-5">
        <p className="text-xs font-medium text-muted-foreground">{item.code}</p>
        <h1 className="mt-1 max-w-4xl text-[1.75rem] leading-tight">{item.title}</h1>
      </header>
      <section className="mt-8 overflow-x-auto border border-border">
        <table className="data-table">
          <tbody>
            <tr><th className="w-36">Symptom</th><td>{item.symptom}</td></tr>
            <tr><th>Root cause</th><td>{item.root_cause}</td></tr>
            <tr><th>Verified note</th><td>{item.metrics_verified}</td></tr>
          </tbody>
        </table>
      </section>
      <section className="mt-8">
        <h2 className="text-lg">Resolution</h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-6">
          {item.resolution_steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <Link href={item.workbench_tool_href.replace("/workbench/?", "/workbench?")} className="text-primary hover:underline">{item.workbench_tool_label}</Link>
          {group !== "shared" ? (
            <Link href={`/labs/${group}`} className="text-primary hover:underline">Open the matching 3D bay</Link>
          ) : (
            <Link href="/labs/humanoids" className="text-primary hover:underline">Open the humanoid 3D bay</Link>
          )}
          {group !== "shared" ? (
            <Link href={`/domains/${group}`} className="text-primary hover:underline">Open the domain briefing</Link>
          ) : (
            <Link href="/domains" className="text-primary hover:underline">Open the domain briefings</Link>
          )}
        </div>
      </section>
      <section className="mt-8 pb-6">
        <h2 className="text-lg">Related stacks</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
          {resourcesBySlugs(item.related_resource_slugs).map((resource) => (
            <li key={resource.slug}>
              <Link href={`/resources/${resource.slug}`} className="text-primary hover:underline">{resource.title}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
