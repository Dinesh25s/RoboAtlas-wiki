import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { architectures, resourcesBySlugs } from "@/lib/catalog";

export const instant = false;

export function generateStaticParams() {
  return architectures.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: architectures.find((item) => item.slug === slug)?.title || "Architecture" };
}

export default async function ArchitecturePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = architectures.find((entry) => entry.slug === slug);
  if (!item) notFound();

  return (
    <div className="shell py-8">
      <Breadcrumb items={[{ href: "/architectures", label: "Architectures" }, { label: item.title }]} />
      <header className="border-b border-border pb-5">
        <p className="text-xs font-medium text-muted-foreground">{item.code}</p>
        <h1 className="mt-1 text-[1.75rem] leading-tight">{item.title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{item.summary}</p>
      </header>
      <div className="mt-6 overflow-x-auto border border-border">
        <table className="data-table">
          <tbody>
            <tr><th className="w-36">ROS</th><td>{item.ros_distro}</td></tr>
            <tr><th>Frames</th><td>{item.frame_chain}</td></tr>
            <tr><th>Compute</th><td>{item.compute_profile}</td></tr>
          </tbody>
        </table>
      </div>
      <section className="mt-8 space-y-6">
        {item.layers.map((layer) => (
          <article key={layer.layer}>
            <h2 className="text-lg">{layer.layer}</h2>
            <p className="mt-2 text-sm leading-6">{layer.role}</p>
            <p className="mt-2 font-mono text-xs text-muted-foreground">{layer.interfaces}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {resourcesBySlugs(layer.resource_slugs).map((resource) => (
                <li key={resource.slug}>
                  <Link href={`/resources/${resource.slug}`} className="text-primary hover:underline">{resource.title}</Link>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>
      <section className="mt-8 pb-6">
        <h2 className="text-lg">Reproduce</h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-6">
          {item.reproducible_steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <Link href={item.workbench_tool_href.replace("/workbench/?", "/workbench?")} className="text-primary hover:underline">{item.workbench_tool_label}</Link>
          {item.compare_slugs?.length ? (
            <Link href={`/compare?ids=${item.compare_slugs.join(",")}`} className="text-primary hover:underline">Compare the stacks in this architecture</Link>
          ) : null}
        </div>
      </section>
    </div>
  );
}
