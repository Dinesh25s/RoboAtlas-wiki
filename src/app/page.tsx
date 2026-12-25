import Image from "next/image";
import Link from "next/link";
import { ResourceCard } from "@/components/resource-card";
import { Button } from "@/components/ui/button";
import {
  DOMAIN_IMAGES,
  architectures,
  caseStudies,
  coreStackSlugs,
  domains,
  learningPaths,
  licenseCounts,
  resources,
  resourcesBySlugs,
} from "@/lib/catalog";

export default function HomePage() {
  const counts = licenseCounts();
  const openSource = (counts.osi || 0) + (counts.osi_with_commercial_option || 0);
  const featured = resources.filter((item) => item.featured).slice(0, 6);

  return (
    <div>
      <section className="shell grid items-end gap-8 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:py-16">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-brass">Engineering encyclopedia · {resources.length} verified stacks</p>
          <h1 className="mt-4 max-w-3xl text-4xl leading-[1.05] text-foreground sm:text-6xl">
            The physical domains of robotics, checked before you integrate.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            Ground, air, water, space, and humanoids, each with books, licenses, failure modes, and the stacks that actually ship. License badges now match the upstream notes, including restricted runtimes and datasets.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button size="lg" nativeButton={false} render={<Link href="/explore" />}>
              Explore the catalog
            </Button>
            <Button size="lg" variant="outline" nativeButton={false} render={<Link href="/domains" />}>
              Open a domain
            </Button>
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              [String(resources.length), "Stacks"],
              [String(openSource), "Open source"],
              [String(domains.length), "Physical domains"],
              [String(learningPaths.length), "Learning paths"],
            ].map(([value, label]) => (
              <div key={label} className="panel px-4 py-3">
                <dt className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">{label}</dt>
                <dd className="mt-1 font-heading text-3xl">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative min-h-[320px] overflow-hidden rounded-[1.6rem] border border-border">
          <Image src="/images/robotics/hub.jpg" alt="Robotics workbench with sensors and compute" fill className="object-cover" priority sizes="(min-width: 1024px) 40vw, 100vw" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5">
            <p className="font-mono text-xs uppercase tracking-wide text-brass">Shared core</p>
            <p className="mt-1 text-sm text-white/90">ROS 2, Pinocchio, GTSAM, MuJoCo, PlotJuggler, and MCAP stay consistent across every domain.</p>
          </div>
        </div>
      </section>

      <section className="shell py-6">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-brass">Five domains</p>
            <h2 className="mt-2 text-3xl">Choose the physics first</h2>
          </div>
          <Link href="/domains" className="text-sm text-brass">All domains</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {domains.map((domain) => (
            <Link key={domain.slug} href={`/domains/${domain.slug}`} className="group overflow-hidden rounded-[1.3rem] border border-border bg-card">
              <div className="relative h-40">
                <Image src={DOMAIN_IMAGES[domain.slug]} alt="" fill className="object-cover transition duration-500 group-hover:scale-105" sizes="240px" />
              </div>
              <div className="p-4">
                <p className="font-mono text-[11px] uppercase tracking-wide text-brass">{domain.code}</p>
                <h3 className="mt-1 text-xl">{domain.shortLabel}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{domain.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell grid gap-4 py-10 lg:grid-cols-3">
        {[
          ["Learn the stack", "Eight tracks from ROS 2 foundations through Nav2, PX4, SLAM, simulation, and embodied AI.", "/learn"],
          ["Read the failure", "Wheel slip, NED and ENU inversion, underwater blackout, and quiet upstream repositories are written down.", "/case-studies"],
          ["Size the hardware", "Nine browser-local calculators for pose, inertia, bandwidth, drive limits, and UAV thrust.", "/workbench"],
        ].map(([title, copy, href]) => (
          <Link key={title} href={href} className="panel p-6">
            <h2 className="text-2xl">{title}</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{copy}</p>
          </Link>
        ))}
      </section>

      <section className="shell py-6">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="text-3xl">Featured stacks</h2>
          <Link href="/explore" className="text-sm text-brass">See all {resources.length}</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {featured.map((resource) => (
            <ResourceCard key={resource.slug} resource={resource} />
          ))}
        </div>
      </section>

      <section className="shell grid gap-4 py-10 lg:grid-cols-2">
        <div className="panel p-6">
          <p className="font-mono text-xs uppercase tracking-wide text-brass">Reference architectures</p>
          <ul className="mt-4 space-y-3">
            {architectures.map((item) => (
              <li key={item.slug}>
                <Link href={`/architectures/${item.slug}`} className="text-lg hover:text-brass">{item.title}</Link>
                <p className="text-sm text-muted-foreground">{item.summary}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="panel p-6">
          <p className="font-mono text-xs uppercase tracking-wide text-brass">Core stack</p>
          <div className="mt-4 grid gap-3">
            {resourcesBySlugs(coreStackSlugs).map((resource) => (
              <Link key={resource.slug} href={`/resources/${resource.slug}`} className="flex items-center justify-between gap-3 border-b border-border/70 pb-3">
                <span>{resource.title}</span>
                <span className="font-mono text-xs text-muted-foreground">{resource.license_spdx}</span>
              </Link>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{caseStudies.length} field case studies sit beside these stacks.</p>
        </div>
      </section>
    </div>
  );
}
