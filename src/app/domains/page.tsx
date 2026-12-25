import Image from "next/image";
import Link from "next/link";
import { DOMAIN_IMAGES, coreStackSlugs, domains, resourcesBySlugs } from "@/lib/catalog";

export const metadata = { title: "Physical domains" };

export default function DomainsPage() {
  return (
    <div className="shell py-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-brass">Five physical domains</p>
      <h1 className="mt-3 max-w-3xl text-4xl sm:text-5xl">One engineering structure for every place a robot has to work.</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Each hub covers physics, failure modes, books, verified stacks, courses, and deployments. Shared libraries stay on the core stack so the same facts are not rewritten five times.
      </p>
      <div className="mt-8 grid gap-5">
        {domains.map((domain) => (
          <Link key={domain.slug} href={`/domains/${domain.slug}`} className="panel grid overflow-hidden md:grid-cols-[280px_1fr]">
            <div className="relative min-h-48">
              <Image src={DOMAIN_IMAGES[domain.slug]} alt="" fill className="object-cover" sizes="280px" />
            </div>
            <div className="p-6">
              <p className="font-mono text-xs uppercase tracking-wide text-brass">{domain.code}</p>
              <h2 className="mt-2 text-3xl">{domain.name}</h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">{domain.deck}</p>
              <p className="mt-4 font-mono text-xs text-muted-foreground">
                {domain.nativeResourceSlugs.length} native stacks · {domain.failureModes.length} failure modes · {domain.deployments.length} deployments
              </p>
            </div>
          </Link>
        ))}
      </div>
      <section className="mt-10">
        <h2 className="text-3xl">Cross-cutting core stack</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {resourcesBySlugs(coreStackSlugs).map((resource) => (
            <Link key={resource.slug} href={`/resources/${resource.slug}`} className="panel p-4">
              <div className="font-medium">{resource.title}</div>
              <p className="mt-1 text-sm text-muted-foreground">{resource.short_description}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
