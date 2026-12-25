import Link from "next/link";
import { notFound } from "next/navigation";
import { SaveButton } from "@/components/save-button";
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
        <Badge variant="outline">{rosTierLabel(resource.ros_support_tier)}</Badge>
      </div>

      {(restricted || quiet || endedRos || ros1 || resource.use_class === "unverified") ? (
        <div className="panel mt-4 p-4 text-sm leading-6" role="status">
          {restricted ? <p>This stack is not free for every job. Read the license class before it goes on a commercial robot.</p> : null}
          {resource.use_class === "unverified" ? <p>The license is not verified. Do not treat this page as permission to ship.</p> : null}
          {ros1 ? <p>This record is ROS 1 only. New work should start on a supported ROS 2 release.</p> : null}
          {endedRos ? <p>Ended ROS releases are still listed upstream: {resource.eol_ros_distributions.join(", ")}. Prefer Jazzy or Lyrical for new work.</p> : null}
          {quiet ? <p>Upstream activity is quiet or missing. Check the last push date before you depend on it in the field.</p> : null}
        </div>
      ) : null}

      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Stars", formatStars(resource.repository_stars)],
          ["Last push", formatDate(resource.latest_repository_update)],
          ["Catalog check", formatDate(resource.metadata_checked_at)],
          ["Human check", resource.human_verified_at ? formatDate(resource.human_verified_at) : "Not human-verified"],
        ].map(([label, value]) => (
          <div key={label} className="panel p-4">
            <dt className="font-mono text-xs uppercase text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-lg">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-8 grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <aside className="order-1 space-y-4 lg:order-2">
          <div className="panel p-5">
            <h2 className="text-xl">License</h2>
            <p className="mt-2 text-sm leading-6">{resource.license_name || "No license name recorded."}</p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{(resource.license_notes || "No additional license note.").replace(/^Verified\b/, "Catalog record:")}</p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">License notes come from the catalog record. A human verification date is {resource.human_verified_at ? "recorded" : "not recorded"}.</p>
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
            <p className="mt-3 text-sm"><span className="text-muted-foreground">ROS support:</span> {rosTierLabel(resource.ros_support_tier)}</p>
            <p className="mt-2 text-sm"><span className="text-muted-foreground">Current ROS:</span> {(resource.current_ros_distributions || []).join(", ") || "Not ROS-specific"}</p>
            {endedRos ? (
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
              {resource.license_url ? <a className="text-brass" href={resource.license_url}>{licenseLinkLabel(resource.license_url)}</a> : null}
              {resource.ros_evidence_url ? <a className="text-brass" href={resource.ros_evidence_url}>ROS distribution evidence</a> : null}
            </div>
          </div>
        </aside>
        <article className="panel order-2 p-6 lg:order-1">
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
      </section>

      <section className="mt-10">
        <h2 className="text-2xl">What to do next</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {domain ? (
            <Link href={`/domains/${domain.slug}`} className="panel p-4">
              <div className="font-medium">Open the {domain.shortLabel.toLowerCase()} briefing</div>
              <p className="mt-1 text-sm text-muted-foreground">{domain.failureModes[0]?.title}</p>
            </Link>
          ) : (
            <Link href="/domains" className="panel p-4">
              <div className="font-medium">Choose the physical domain</div>
              <p className="mt-1 text-sm text-muted-foreground">This stack is shared across robot types. Start from the room the robot has to work in.</p>
            </Link>
          )}
          {domain ? (
            <Link href={`/labs/${domain.slug}`} className="panel p-4">
              <div className="font-medium">Check the {domain.shortLabel.toLowerCase()} 3D bay</div>
              <p className="mt-1 text-sm text-muted-foreground">The bay stays tied to the numbers for this robot type.</p>
            </Link>
          ) : null}
          {checks[1] ? (
            <Link href={checks[1].href} className="panel p-4">
              <div className="font-medium">{checks[1].label}</div>
            </Link>
          ) : (
            <Link href="/workbench" className="panel p-4">
              <div className="font-medium">Open the workbench</div>
            </Link>
          )}
          {cases[0] ? (
            <Link href={`/case-studies/${cases[0].slug}`} className="panel p-4">
              <div className="font-medium">{cases[0].title}</div>
              <p className="mt-1 text-sm text-muted-foreground">{cases[0].symptom}</p>
            </Link>
          ) : null}
          {guides[0] ? (
            <Link href={`/guides/${guides[0].slug}`} className="panel p-4">
              <div className="font-medium">{guides[0].title}</div>
            </Link>
          ) : null}
          {tracks[0] ? (
            <Link href={`/learn/${tracks[0].slug}`} className="panel p-4">
              <div className="font-medium">{tracks[0].title}</div>
            </Link>
          ) : null}
        </div>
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
