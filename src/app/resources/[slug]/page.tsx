import Link from "next/link";
import { notFound } from "next/navigation";
import { SaveButton } from "@/components/save-button";
import { Badge } from "@/components/ui/badge";
import {
  DOMAIN_LABELS,
  TYPE_LABELS,
  USE_LABELS,
  activityLabel,
  formatDate,
  formatStars,
  getResource,
  resources,
} from "@/lib/catalog";

export const instant = false;

export function generateStaticParams() {
  return resources.map((resource) => ({ slug: resource.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: getResource(slug)?.title || "Stack" };
}

export default async function ResourcePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const resource = getResource(slug);
  if (!resource) notFound();

  const related = resources
    .filter((item) => item.slug !== resource.slug && (item.primary_domain === resource.primary_domain || item.domain_group === resource.domain_group))
    .slice(0, 4);

  return (
    <div className="shell py-10">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-signal">
        Stack file · {TYPE_LABELS[resource.resource_type]} · {DOMAIN_LABELS[resource.primary_domain]}
      </p>
      <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="max-w-4xl text-4xl sm:text-5xl">{resource.title}</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-muted-foreground">{resource.short_description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <SaveButton slug={resource.slug} />
          <Link href={`/compare?ids=${resource.slug}`} className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm">Compare</Link>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Badge>{USE_LABELS[resource.use_class || "unverified"]}</Badge>
        <Badge variant="outline">{resource.license_spdx || "SPDX not declared"}</Badge>
        <Badge variant="secondary">{activityLabel(resource)}</Badge>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Stars", formatStars(resource.repository_stars)],
          ["Last push", formatDate(resource.latest_repository_update)],
          ["Catalog check", formatDate(resource.metadata_checked_at)],
          ["Difficulty", resource.difficulty_level],
        ].map(([label, value]) => (
          <div key={label} className="panel p-4">
            <dt className="font-mono text-xs uppercase text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-lg">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-8 grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <article className="panel p-6">
          <h2 className="text-2xl">What it does</h2>
          <p className="mt-3 leading-7 text-muted-foreground">{resource.full_description}</p>
          {resource.what_it_does ? <p className="mt-3 leading-7">{resource.what_it_does}</p> : null}
          <h3 className="mt-6 text-xl">Capabilities</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
            {(resource.main_features || []).map((feature) => <li key={feature}>{feature}</li>)}
          </ul>
          <h3 className="mt-6 text-xl">Install</h3>
          <p className="mt-3 rounded-xl bg-muted p-4 text-sm leading-6">{resource.installation_notes || "Follow the upstream documentation before installing."}</p>
        </article>
        <aside className="space-y-4">
          <div className="panel p-5">
            <h2 className="text-xl">License</h2>
            <p className="mt-2 text-sm leading-6">{resource.license_name || "No license name recorded."}</p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{resource.license_notes || "No additional license note."}</p>
            {resource.license_breakdown ? (
              <ul className="mt-3 space-y-1 text-sm">
                {Object.entries(resource.license_breakdown).map(([key, value]) => (
                  <li key={key}><span className="font-mono text-xs uppercase text-brass">{key}</span> {String(value)}</li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className="panel p-5">
            <h2 className="text-xl">Compatibility</h2>
            <p className="mt-3 text-sm"><span className="text-muted-foreground">Current ROS:</span> {(resource.current_ros_distributions || []).join(", ") || "Not ROS-specific"}</p>
            {(resource.eol_ros_distributions || []).length > 0 ? (
              <p className="mt-2 text-sm text-brass">Ended releases still listed upstream: {resource.eol_ros_distributions.join(", ")}. Prefer Jazzy or Lyrical for new work.</p>
            ) : null}
            <p className="mt-2 text-sm"><span className="text-muted-foreground">Simulators:</span> {(resource.simulators || []).join(", ") || "None recorded"}</p>
            <p className="mt-2 text-sm"><span className="text-muted-foreground">Languages:</span> {(resource.programming_languages || []).join(", ") || "Not recorded"}</p>
            <p className="mt-2 text-sm"><span className="text-muted-foreground">Hardware:</span> {(resource.hardware_requirements || []).join("; ") || "None recorded"}</p>
          </div>
          <div className="panel p-5">
            <h2 className="text-xl">Upstream</h2>
            <div className="mt-3 flex flex-col gap-2 text-sm">
              {resource.source_url ? <a className="text-brass" href={resource.source_url}>Official source</a> : null}
              {resource.documentation_url ? <a className="text-brass" href={resource.documentation_url}>Documentation</a> : null}
              {resource.github_url ? <a className="text-brass" href={resource.github_url}>{resource.github_id}</a> : null}
              {resource.license_url ? <a className="text-brass" href={resource.license_url}>License file</a> : null}
            </div>
          </div>
        </aside>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl">Nearby stacks</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {related.map((item) => (
            <Link key={item.slug} href={`/resources/${item.slug}`} className="panel p-4">
              <div className="font-medium">{item.title}</div>
              <p className="mt-1 text-sm text-muted-foreground">{item.short_description}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
