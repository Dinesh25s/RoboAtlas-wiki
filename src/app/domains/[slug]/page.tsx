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
      <section className="border-b border-border">
        <div className="relative h-56 overflow-hidden bg-[#061018] sm:h-[28rem]">
          <Image
            src={DOMAIN_IMAGES[domain.slug]}
            alt=""
            fill
            className="scale-110 object-cover object-center opacity-45 blur-2xl"
            sizes="100vw"
          />
          <Image
            src={DOMAIN_IMAGES[domain.slug]}
            alt=""
            fill
            className="object-contain object-center"
            priority
            sizes="100vw"
          />
        </div>
        <div className="shell py-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal">Domain briefing · {domain.code}</p>
          <h1 className="mt-2 text-5xl sm:text-7xl">{domain.name}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">{domain.deck}</p>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-foreground/90">{domain.failureModes[0]?.symptom}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/labs/${domain.slug}`} className="inline-flex h-9 items-center border border-border px-3 text-sm hover:bg-muted">Open the {domain.shortLabel.toLowerCase()} 3D bay</Link>
            <Link href={`/explore?group=${domain.slug}`} className="inline-flex h-9 items-center border border-border px-3 text-sm hover:bg-muted">Filter {domain.nativeResourceSlugs.length} native stacks</Link>
          </div>
        </div>
      </section>
      <div className="shell space-y-10 py-10">
        <section>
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
            <p className="font-mono text-xs uppercase text-muted-foreground">Frame convention</p>
            <p className="mt-2 text-sm leading-6">{domain.frameConvention}</p>
          </div>
          <div className="panel p-5">
            <p className="font-mono text-xs uppercase text-muted-foreground">Control rates</p>
            <p className="mt-2 text-sm leading-6">{domain.controlRates}</p>
          </div>
          <div className="panel p-5">
            <p className="font-mono text-xs uppercase text-muted-foreground">Outside ROS</p>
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

        <section>
          <h2 className="text-3xl">Failure modes</h2>
          <div className="mt-4 grid gap-4">
            {domain.failureModes.map((mode) => (
              <article key={mode.title} className="panel p-5">
                <h3 className="text-2xl">{mode.title}</h3>
                <dl className="mt-4 grid gap-3 md:grid-cols-3">
                  <div><dt className="font-mono text-xs uppercase text-brass">Symptom</dt><dd className="mt-1 text-sm leading-6 text-muted-foreground">{mode.symptom}</dd></div>
                  <div><dt className="font-mono text-xs uppercase text-brass">Root cause</dt><dd className="mt-1 text-sm leading-6 text-muted-foreground">{mode.rootCause}</dd></div>
                  <div><dt className="font-mono text-xs uppercase text-brass">Mitigation</dt><dd className="mt-1 text-sm leading-6 text-muted-foreground">{mode.mitigation}</dd></div>
                </dl>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-3xl">Books</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {domain.books.map((book) => (
              <article key={book.title} className="panel p-5">
                <p className="font-mono text-xs uppercase text-brass">{book.accessType}</p>
                <h3 className="mt-2 text-2xl">{book.title}</h3>
                <p className="text-sm text-muted-foreground">{book.authors}</p>
                <p className="mt-3 text-sm leading-6">{book.note}</p>
                {"url" in book && book.url ? <a className="mt-3 inline-block text-sm text-brass" href={book.url}>Open edition</a> : null}
              </article>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-3xl">Native stacks</h2>
            <Link href={`/explore?group=${domain.slug}`} className="text-sm text-brass">Filter explorer</Link>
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

        <section>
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
