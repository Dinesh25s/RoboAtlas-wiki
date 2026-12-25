import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchitectureStrip } from "@/components/architecture-strip";
import { Breadcrumb } from "@/components/breadcrumb";
import { JsonLd } from "@/components/json-ld";
import { ResourceTable } from "@/components/resource-table";
import { DOMAIN_CHECKS, architectures, deploymentEvidenceLabel, domains, getDomain, resourcesBySlugs } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/site";
import { DOMAIN_DEPTH, DOMAIN_MIDDLEWARE } from "@/lib/trust";

const DOMAIN_ARCHITECTURE: Record<string, string> = {
  ground: "autonomous-mobile-robot-nav2",
  air: "gps-denied-px4-uav-autonomy",
  water: "underwater-auv-and-space-robotics-stack",
  space: "underwater-auv-and-space-robotics-stack",
  humanoids: "gpu-rl-legged-sim-to-real",
};

export const instant = false;

export function generateStaticParams() {
  return domains.map((domain) => ({ slug: domain.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const domain = getDomain(slug);
  return { title: domain?.name || "Domain" };
}

export default async function DomainPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const domain = getDomain(slug);
  if (!domain) notFound();
  const native = resourcesBySlugs(domain.nativeResourceSlugs);
  const shared = resourcesBySlugs(domain.crossCuttingResourceSlugs);
  const architecture = architectures.find((item) => item.slug === DOMAIN_ARCHITECTURE[domain.slug]);
  const depth = DOMAIN_DEPTH[domain.slug];

  return (
    <div className="shell py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TechArticle",
          headline: domain.name,
          description: domain.deck,
          url: absoluteUrl(`/domains/${domain.slug}`),
        }}
      />
      <Breadcrumb items={[{ href: "/domains", label: "Domains" }, { label: domain.shortLabel }]} />
      <header className="border-b border-border pb-5">
        <p className="text-xs font-medium text-muted-foreground">{domain.code} · {depth} · {DOMAIN_MIDDLEWARE[domain.slug]}</p>
        <h1 className="mt-1 text-[1.75rem] leading-tight">{domain.name}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{domain.deck}</p>
        {depth === "Reference Blueprint" ? (
          <p className="mt-3 border border-border px-3 py-2 text-sm">
            Reference blueprint. Verify the upstream docs before hardware moves. Contribute a correction when a recorded fact is wrong.
          </p>
        ) : (
          <p className="mt-3 border border-border px-3 py-2 text-sm">
            Flagship plate. Failure modes, native stacks, and the production architecture below are the working set for this domain.
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <Link href={`/labs/${domain.slug}`} className="text-primary hover:underline">Open the {domain.shortLabel.toLowerCase()} 3D bay</Link>
          <Link href={`/explore?group=${domain.slug}`} className="text-primary hover:underline">See {domain.nativeResourceSlugs.length} native stacks</Link>
          <Link href="/wiki" className="text-primary hover:underline">Open the wiki index</Link>
        </div>
      </header>

      <nav className="sticky top-14 z-20 border-b border-border bg-background/90 py-2 backdrop-blur-sm" aria-label="On this page">
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <a href="#spec" className="text-muted-foreground hover:text-foreground">Specification</a>
          <a href="#checks" className="text-muted-foreground hover:text-foreground">Checks</a>
          <a href="#failures" className="text-muted-foreground hover:text-foreground">Failures</a>
          <a href="#stacks" className="text-muted-foreground hover:text-foreground">Stacks</a>
          <a href="#learning" className="text-muted-foreground hover:text-foreground">Books and courses</a>
          <a href="#tools" className="text-muted-foreground hover:text-foreground">Tools</a>
        </div>
      </nav>

      <section id="spec" className="mt-8 scroll-mt-28">
        <h2 className="text-lg">Specification</h2>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table">
            <tbody>
              <tr><th className="w-40">Frame convention</th><td>{domain.frameConvention}</td></tr>
              <tr><th>Control rates</th><td>{domain.controlRates}</td></tr>
              <tr><th>Outside ROS</th><td>{domain.nonRosReality}</td></tr>
              <tr><th>Compute envelope</th><td>{architecture?.compute_profile || "Not recorded as a single compute tier. Check the native stack hardware notes."}</td></tr>
              <tr><th>BOM cost tiers</th><td>Hobby / research / production prices are not recorded in this catalog. Use the hardware notes on each stack.</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-3xl text-sm leading-6 text-muted-foreground">{domain.primer.overview}</p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6">
          {domain.primer.physicsFocus.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>

      <section id="checks" className="mt-10 scroll-mt-28">
        <h2 className="text-lg">Checks before hardware moves</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">
          {(DOMAIN_CHECKS[domain.slug] || []).map((check) => (
            <li key={check.href}>
              <Link href={check.href} className="text-primary hover:underline">{check.label}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="failures" className="mt-10 scroll-mt-28">
        <h2 className="text-lg">Failure modes</h2>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table min-w-[760px]">
            <thead>
              <tr>
                <th>Failure</th>
                <th>Symptom</th>
                <th>Root cause</th>
                <th>Mitigation</th>
              </tr>
            </thead>
            <tbody>
              {domain.failureModes.map((mode) => (
                <tr key={mode.title}>
                  <td className="font-medium">{mode.title}</td>
                  <td>{mode.symptom}</td>
                  <td>{mode.rootCause}</td>
                  <td>{mode.mitigation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="stacks" className="mt-10 scroll-mt-28">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Native stacks</h2>
          <Link href={`/explore?group=${domain.slug}`} className="text-sm text-primary hover:underline">Open in the catalog</Link>
        </div>
        <div className="mt-3">
          <ResourceTable resources={native} />
        </div>
        <h3 className="mt-6 text-base">Shared packages used here</h3>
        <ul className="mt-2 columns-1 gap-x-8 text-sm sm:columns-2">
          {shared.map((resource) => (
            <li key={resource.slug} className="break-inside-avoid py-0.5">
              <Link href={`/resources/${resource.slug}`} className="text-primary hover:underline">{resource.title}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="learning" className="mt-10 scroll-mt-28">
        <h2 className="text-lg">Books</h2>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table min-w-[680px]">
            <thead>
              <tr>
                <th>Title</th>
                <th>Authors</th>
                <th>Best for</th>
                <th>Access</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {domain.books.map((book) => (
                <tr key={book.title}>
                  <td>
                    {"url" in book && book.url ? <a href={book.url} className="font-medium hover:underline">{book.title}</a> : book.title}
                  </td>
                  <td>{book.authors}</td>
                  <td>{book.audience}</td>
                  <td>{book.accessType}</td>
                  <td>{book.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="mt-8 text-base">Courses</h3>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table min-w-[680px]">
            <thead>
              <tr>
                <th>Course</th>
                <th>Institution</th>
                <th>Instructor</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {domain.courses.map((course) => (
                <tr key={course.title}>
                  <td><a href={course.url} className="font-medium hover:underline">{course.title}</a></td>
                  <td>{course.institution}</td>
                  <td>{course.instructor}</td>
                  <td>{course.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {architecture ? (
        <section className="mt-10">
          <h2 className="text-lg">Where it is used</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{architecture.summary}</p>
          <ArchitectureStrip title={architecture.title} layers={architecture.layers} />
          <p className="mt-2 text-sm">
            <Link href={`/architectures/${architecture.slug}`} className="text-primary hover:underline">Open the full architecture record</Link>
          </p>
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="text-lg">Reported deployments</h2>
        <p className="mt-2 text-sm text-muted-foreground">These are catalog reports. None of the rows include a source URL, so treat the figures as unverified here.</p>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table min-w-[760px]">
            <thead>
              <tr>
                <th>Organization</th>
                <th>System</th>
                <th>Evidence</th>
                <th>Environment</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {domain.deployments.map((item) => (
                <tr key={item.organization}>
                  <td className="font-medium">{item.organization}</td>
                  <td>{item.system}</td>
                  <td>{deploymentEvidenceLabel(item.evidenceLabel)}</td>
                  <td>{item.environment} · {item.specs}</td>
                  <td>{item.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg">Industry and ecosystem updates</h2>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table min-w-[680px]">
            <thead>
              <tr>
                <th>Source</th>
                <th>Cadence</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {domain.feeds.map((feed) => (
                <tr key={feed.name}>
                  <td><a href={feed.url} className="font-medium hover:underline">{feed.name}</a></td>
                  <td>{feed.cadence}</td>
                  <td>{feed.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="tools" className="mt-10 scroll-mt-28 pb-6">
        <h2 className="text-lg">Tools for this domain</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">
          <li>
            <Link href={`/labs/${domain.slug}`} className="text-primary hover:underline">Open the {domain.shortLabel.toLowerCase()} 3D bay</Link>
            <span className="text-muted-foreground"> — orbit the model and change the numbers that decide whether this robot can move.</span>
          </li>
          {domain.workbenchLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href.replace("/workbench/?", "/workbench?")} className="text-primary hover:underline">{link.label}</Link>
              <span className="text-muted-foreground"> — {link.purpose}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
