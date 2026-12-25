import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ResourceCard } from "@/components/resource-card";
import { DOMAIN_CHECKS, DOMAIN_IMAGES, deploymentEvidenceLabel, domains, getDomain, resourcesBySlugs } from "@/lib/catalog";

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

  return (
    <div>
      <section className="border-b border-border bg-card">
        <div className="shell grid items-center gap-8 py-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="text-sm font-medium text-primary">{domain.shortLabel} domain</p>
            <h1 className="mt-2 text-4xl sm:text-5xl">{domain.name}</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">{domain.deck}</p>
            <p className="mt-4 max-w-2xl text-sm leading-6">{domain.failureModes[0]?.symptom}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/labs/${domain.slug}`} className="inline-flex h-9 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground">Open the {domain.shortLabel.toLowerCase()} 3D bay</Link>
              <Link href={`/explore?group=${domain.slug}`} className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm hover:bg-muted">See {domain.nativeResourceSlugs.length} native stacks</Link>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border">
            <Image
              src={DOMAIN_IMAGES[domain.slug]}
              alt={`${domain.name} robot`}
              fill
              className="object-cover"
              priority
              sizes="(min-width: 1024px) 46vw, 100vw"
            />
          </div>
        </div>
      </section>
      <nav className="sticky top-16 z-20 border-b border-border bg-background/90 backdrop-blur-md" aria-label="On this page">
        <div className="shell flex flex-wrap gap-x-4 gap-y-2 py-3 text-sm">
          <a href="#checks" className="text-muted-foreground hover:text-foreground">Checks</a>
          <a href="#failures" className="text-muted-foreground hover:text-foreground">Failures</a>
          <a href="#stacks" className="text-muted-foreground hover:text-foreground">Stacks</a>
          <a href="#learning" className="text-muted-foreground hover:text-foreground">Books and courses</a>
          <a href="#tools" className="text-muted-foreground hover:text-foreground">Tools</a>
        </div>
      </nav>
      <div className="shell space-y-10 py-10">
        <section id="checks" className="scroll-mt-32">
          <h2 className="text-3xl">What to check next</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {(DOMAIN_CHECKS[domain.slug] || []).map((check) => (
              <Link key={check.href} href={check.href} className="panel p-4">
                <div className="font-medium">{check.label}</div>
              </Link>
            ))}
          </div>
        </section>
        <section className="grid gap-4 md:grid-cols-3">
          <div className="panel p-5">
            <p className="text-xs font-medium text-muted-foreground">Frame convention</p>
            <p className="mt-2 text-sm leading-6">{domain.frameConvention}</p>
          </div>
          <div className="panel p-5">
            <p className="text-xs font-medium text-muted-foreground">Control rates</p>
            <p className="mt-2 text-sm leading-6">{domain.controlRates}</p>
          </div>
          <div className="panel p-5">
            <p className="text-xs font-medium text-muted-foreground">Outside ROS</p>
            <p className="mt-2 text-sm leading-6">{domain.nonRosReality}</p>
          </div>
        </section>

        <section>
          <h2 className="text-3xl">Physics</h2>
          <p className="mt-3 max-w-3xl leading-7 text-muted-foreground">{domain.primer.overview}</p>
          <ul className="mt-4 grid gap-3 md:grid-cols-3">
            {domain.primer.physicsFocus.map((item) => (
              <li key={item} className="panel p-4 text-sm leading-6">{item}</li>
            ))}
          </ul>
        </section>

        <section id="failures" className="scroll-mt-32">
          <h2 className="text-3xl">Failure modes</h2>
          <div className="mt-4 grid gap-4">
            {domain.failureModes.map((mode) => (
              <article key={mode.title} className="panel p-5">
                <h3 className="text-2xl">{mode.title}</h3>
                <dl className="mt-4 grid gap-3 md:grid-cols-3">
                  <div><dt className="text-xs font-medium text-primary">Symptom</dt><dd className="mt-1 text-sm leading-6 text-muted-foreground">{mode.symptom}</dd></div>
                  <div><dt className="text-xs font-medium text-primary">Root cause</dt><dd className="mt-1 text-sm leading-6 text-muted-foreground">{mode.rootCause}</dd></div>
                  <div><dt className="text-xs font-medium text-primary">Mitigation</dt><dd className="mt-1 text-sm leading-6 text-muted-foreground">{mode.mitigation}</dd></div>
                </dl>
              </article>
            ))}
          </div>
        </section>

        <section id="learning" className="scroll-mt-32">
          <h2 className="text-3xl">Books</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {domain.books.map((book) => (
              <article key={book.title} className="panel p-5">
                <p className="text-xs font-medium text-primary">{book.accessType}</p>
                <h3 className="mt-2 text-2xl">{book.title}</h3>
                <p className="text-sm text-muted-foreground">{book.authors}</p>
                <p className="mt-3 text-sm leading-6">{book.note}</p>
                {"url" in book && book.url ? <a className="mt-3 inline-block text-sm text-brass" href={book.url}>Open edition</a> : null}
              </article>
            ))}
          </div>
        </section>

        <section id="stacks" className="scroll-mt-32">
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-3xl">Native stacks</h2>
            <Link href={`/explore?group=${domain.slug}`} className="text-sm font-medium text-primary">Open in the catalog</Link>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {native.map((resource) => <ResourceCard key={resource.slug} resource={resource} />)}
          </div>
        </section>

        <section>
          <h2 className="text-3xl">Shared packages used here</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {shared.map((resource) => (
              <Link key={resource.slug} href={`/resources/${resource.slug}`} className="rounded-full border border-border px-3 py-1.5 text-sm hover:border-brass">
                {resource.title}
              </Link>
            ))}
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl">Courses</h2>
            <div className="mt-4 space-y-3">
              {domain.courses.map((course) => (
                <a key={course.title} href={course.url} className="panel block p-4">
                  <p className="font-mono text-xs text-brass">{course.institution}</p>
                  <h3 className="mt-1 text-xl">{course.title}</h3>
                  <p className="text-sm text-muted-foreground">{course.instructor}</p>
                  <p className="mt-2 text-sm">{course.note}</p>
                </a>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-3xl">Deployments</h2>
            <p className="mt-2 text-sm text-muted-foreground">These are catalog reports. None of the cards on this page include a source URL, so treat the figures as unverified here.</p>
            <div className="mt-4 space-y-3">
              {domain.deployments.map((item) => (
                <article key={item.organization} className="panel p-4">
                  <p className="font-mono text-xs text-brass">{deploymentEvidenceLabel(item.evidenceLabel)}</p>
                  <h3 className="mt-1 text-xl">{item.organization}</h3>
                  <p className="text-sm text-muted-foreground">{item.system}</p>
                  <p className="mt-2 text-sm leading-6">{item.note}</p>
                  <p className="mt-2 font-mono text-xs text-muted-foreground">{item.environment} · {item.specs}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="tools" className="scroll-mt-32">
          <h2 className="text-3xl">3D bay for this robot</h2>
          <Link href={`/labs/${domain.slug}`} className="panel mt-4 block p-4">
            <div className="font-medium">Open the {domain.shortLabel.toLowerCase()} 3D bay</div>
            <p className="mt-1 text-sm text-muted-foreground">Orbit the model and change the numbers that decide whether this robot can move.</p>
          </Link>
        </section>

        <section>
          <h2 className="text-3xl">Workbench for this domain</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {domain.workbenchLinks.map((link) => (
              <Link key={link.href} href={link.href.replace("/workbench/?", "/workbench?")} className="panel p-4">
                <div className="font-medium">{link.label}</div>
                <p className="mt-1 text-sm text-muted-foreground">{link.purpose}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
