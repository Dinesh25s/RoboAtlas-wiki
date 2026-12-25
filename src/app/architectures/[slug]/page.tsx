import Link from "next/link";
import { notFound } from "next/navigation";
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
    <div className="shell py-10">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-brass">{item.code}</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">{item.title}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-muted-foreground">{item.summary}</p>
      <dl className="mt-6 grid gap-3 md:grid-cols-3">
        <div className="panel p-4"><dt className="font-mono text-xs uppercase text-muted-foreground">ROS</dt><dd className="mt-1">{item.ros_distro}</dd></div>
        <div className="panel p-4"><dt className="font-mono text-xs uppercase text-muted-foreground">Frames</dt><dd className="mt-1 text-sm">{item.frame_chain}</dd></div>
        <div className="panel p-4"><dt className="font-mono text-xs uppercase text-muted-foreground">Compute</dt><dd className="mt-1 text-sm">{item.compute_profile}</dd></div>
      </dl>
      <section className="mt-8 space-y-3">
        {item.layers.map((layer) => (
          <article key={layer.layer} className="panel p-5">
            <h2 className="text-2xl">{layer.layer}</h2>
            <p className="mt-2 text-sm leading-6">{layer.role}</p>
            <p className="mt-2 font-mono text-xs text-muted-foreground">{layer.interfaces}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {resourcesBySlugs(layer.resource_slugs).map((resource) => (
                <Link key={resource.slug} href={`/resources/${resource.slug}`} className="rounded-full border border-border px-3 py-1 text-sm">{resource.title}</Link>
              ))}
            </div>
          </article>
        ))}
      </section>
      <section className="panel mt-8 p-6">
        <h2 className="text-2xl">Reproduce</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6">
          {item.reproducible_steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <div className="mt-4 flex flex-wrap gap-4">
          <Link href={item.workbench_tool_href.replace("/workbench/?", "/workbench?")} className="text-sm text-brass">{item.workbench_tool_label}</Link>
          {item.compare_slugs?.length ? (
            <Link href={`/compare?ids=${item.compare_slugs.join(",")}`} className="text-sm text-brass">Compare the stacks in this architecture</Link>
          ) : null}
        </div>
      </section>
    </div>
  );
}
