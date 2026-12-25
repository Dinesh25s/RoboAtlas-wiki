import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { JsonLd } from "@/components/json-ld";
import { ResourceTable } from "@/components/resource-table";
import { SaveButton } from "@/components/save-button";
import { TrustBadges } from "@/components/trust-badges";
import { Badge } from "@/components/ui/badge";
import {
  DOMAIN_CHECKS,
  DOMAIN_LABELS,
  TYPE_LABELS,
  USE_LABELS,
  activityLabel,
  casesForResource,
  domainForGroup,
  formatDate,
  formatStars,
  getResource,
  guidesForResource,
  licenseLinkLabel,
  resources,
  rosTierLabel,
  tracksForResource,
} from "@/lib/catalog";
import { absoluteUrl } from "@/lib/site";
import { stackGotchas } from "@/lib/trust";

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
    .slice(0, 6);
  const domain = domainForGroup(resource.domain_group);
  const tracks = tracksForResource(resource.slug);
  const guides = guidesForResource(resource.slug);
  const cases = casesForResource(resource.slug);
  const checks = domain ? DOMAIN_CHECKS[domain.slug] || [] : [];
  const restricted = resource.use_class === "restricted" || resource.use_class === "restricted_runtime" || resource.use_class === "restricted_data";
  const quiet = resource.activity === "quiet" || resource.activity === "no_repo_signal";
  const endedRos = (resource.eol_ros_distributions || []).length > 0;
  const ros1 = resource.ros_support_tier === "ros1_only";

  return (
    <div className="shell py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TechArticle",
          headline: resource.title,
          description: resource.short_description,
          url: absoluteUrl(`/resources/${resource.slug}`),
        }}
      />
      <Breadcrumb
        items={[
          { href: "/explore", label: "Catalog" },
          { label: resource.title },
        ]}
      />
      <div className="flex flex-col gap-4 border-b border-border pb-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            {TYPE_LABELS[resource.resource_type]} · {DOMAIN_LABELS[resource.primary_domain]}
          </p>
          <h1 className="mt-1 max-w-4xl text-[1.75rem] leading-tight">{resource.title}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{resource.short_description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <SaveButton slug={resource.slug} />
          <Link href={`/compare?ids=${resource.slug}`} className="inline-flex h-8 items-center rounded-full border border-black/20 bg-[linear-gradient(180deg,#ffffff_0%,#eef0f2_100%)] px-3 text-sm text-[#111111] shadow-[0_4px_12px_rgba(0,0,0,0.08)] dark:border-white/20 dark:bg-card dark:bg-none dark:text-foreground">Compare</Link>
        </div>
      </div>

      <div className="mt-4">
        <TrustBadges resource={resource} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Badge>{USE_LABELS[resource.use_class || "unverified"]}</Badge>
        <Badge variant="outline">{resource.license_spdx || "SPDX not declared"}</Badge>
        <Badge variant="secondary">{activityLabel(resource)}</Badge>
        <Badge variant="outline">{rosTierLabel(resource.ros_support_tier)}</Badge>
      </div>

      {(restricted || quiet || endedRos || ros1 || resource.use_class === "unverified") ? (
        <div className="mt-4 border border-border bg-muted px-4 py-3 text-sm leading-6" role="status">
          {restricted ? <p>This stack is not free for every job. Read the license class before it goes on a commercial robot.</p> : null}
          {resource.use_class === "unverified" ? <p>The license is not verified. Do not treat this page as permission to ship.</p> : null}
          {ros1 ? <p>This record is ROS 1 only. New work should start on a supported ROS 2 release.</p> : null}
          {endedRos ? <p>Ended ROS releases are still listed upstream: {resource.eol_ros_distributions.join(", ")}. Prefer Jazzy or Lyrical for new work.</p> : null}
          {quiet ? <p>Upstream activity is quiet or missing. Check the last push date before you depend on it in the field.</p> : null}
        </div>
      ) : null}

      <section className="mt-8">
        <h2 className="text-lg">Record</h2>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table">
            <tbody>
              <tr><th className="w-44">Stars</th><td>{formatStars(resource.repository_stars)}</td></tr>
              <tr><th>Last push</th><td>{formatDate(resource.latest_repository_update)}</td></tr>
              <tr><th>Catalog check</th><td>{formatDate(resource.metadata_checked_at)}</td></tr>
              <tr><th>Human check</th><td>{resource.human_verified_at ? formatDate(resource.human_verified_at) : "Not human-verified"}</td></tr>
              <tr><th>License</th><td>{resource.license_name || "No license name recorded."}</td></tr>
              <tr><th>License notes</th><td>{(resource.license_notes || "No additional license note.").replace(/^Verified\b/, "Catalog record:")}</td></tr>
              <tr><th>ROS support</th><td>{rosTierLabel(resource.ros_support_tier)}</td></tr>
              <tr><th>Current ROS</th><td>{(resource.current_ros_distributions || []).join(", ") || "Not ROS-specific"}</td></tr>
              {endedRos ? <tr><th>Ended ROS</th><td>{resource.eol_ros_distributions.join(", ")}. Prefer Jazzy or Lyrical for new work.</td></tr> : null}
              <tr><th>Simulators</th><td>{(resource.simulators || []).join(", ") || "None recorded"}</td></tr>
              <tr><th>Languages</th><td>{(resource.programming_languages || []).join(", ") || "Not recorded"}</td></tr>
              <tr><th>Hardware</th><td>{(resource.hardware_requirements || []).join("; ") || "None recorded"}</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">License notes come from the catalog record. A human verification date is {resource.human_verified_at ? "recorded" : "not recorded"}.</p>
        {resource.license_breakdown ? (
          <ul className="mt-3 space-y-1 text-sm">
            {Object.entries(resource.license_breakdown).map(([key, value]) => (
              <li key={key}><span className="font-medium">{key}</span> {String(value)}</li>
            ))}
          </ul>
        ) : null}
      </section>

      <section className="mt-8 border border-amber-500/40 bg-muted/40 px-4 py-3">
        <h2 className="text-base">What breaks / known gotchas</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6">
          {stackGotchas(resource).map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-lg">What it does</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{resource.full_description}</p>
        {resource.what_it_does ? <p className="mt-3 max-w-3xl text-sm leading-6">{resource.what_it_does}</p> : null}
        <h3 className="mt-6 text-base">Capabilities</h3>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6">
          {(resource.main_features || []).map((feature) => <li key={feature}>{feature}</li>)}
        </ul>
        <h3 className="mt-6 text-base">Install</h3>
        <p className="mt-2 border border-border bg-muted px-4 py-3 text-sm leading-6">{resource.installation_notes || "Follow the upstream documentation before installing."}</p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg">Upstream</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">
          {resource.source_url ? <li><a className="text-primary hover:underline" href={resource.source_url}>Official source</a></li> : null}
          {resource.documentation_url ? <li><a className="text-primary hover:underline" href={resource.documentation_url}>Documentation</a></li> : null}
          {resource.github_url ? <li><a className="text-primary hover:underline" href={resource.github_url}>{resource.github_id}</a></li> : null}
          {resource.license_url ? <li><a className="text-primary hover:underline" href={resource.license_url}>{licenseLinkLabel(resource.license_url)}</a></li> : null}
          {resource.ros_evidence_url ? <li><a className="text-primary hover:underline" href={resource.ros_evidence_url}>ROS distribution evidence</a></li> : null}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-lg">What to do next</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">
          {domain ? (
            <li><Link href={`/domains/${domain.slug}`} className="text-primary hover:underline">Open the {domain.shortLabel.toLowerCase()} briefing</Link> — {domain.failureModes[0]?.title}</li>
          ) : (
            <li><Link href="/domains" className="text-primary hover:underline">Choose the physical domain</Link> — this stack is shared across robot types.</li>
          )}
          {domain ? (
            <li><Link href={`/labs/${domain.slug}`} className="text-primary hover:underline">Check the {domain.shortLabel.toLowerCase()} 3D bay</Link></li>
          ) : null}
          {checks[1] ? <li><Link href={checks[1].href} className="text-primary hover:underline">{checks[1].label}</Link></li> : <li><Link href="/workbench" className="text-primary hover:underline">Open the workbench</Link></li>}
          {cases[0] ? <li><Link href={`/case-studies/${cases[0].slug}`} className="text-primary hover:underline">{cases[0].title}</Link></li> : null}
          {guides[0] ? <li><Link href={`/guides/${guides[0].slug}`} className="text-primary hover:underline">{guides[0].title}</Link></li> : null}
          {tracks[0] ? <li><Link href={`/learn/${tracks[0].slug}`} className="text-primary hover:underline">{tracks[0].title}</Link></li> : null}
        </ul>
      </section>

      <section className="mt-8 pb-6">
        <h2 className="text-lg">Nearby stacks</h2>
        <div className="mt-3">
          <ResourceTable resources={related} />
        </div>
      </section>
    </div>
  );
}
