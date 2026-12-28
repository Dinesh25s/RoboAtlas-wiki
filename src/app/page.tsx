import Link from "next/link";
import { HomeSearch } from "@/components/home-search";
import { JsonLd } from "@/components/json-ld";
import { domains, resources } from "@/lib/catalog";
import { wikiPapers } from "@/lib/feeds";
import { orderedPaths } from "@/lib/library";
import { absoluteUrl, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export default function HomePage() {
  const paths = orderedPaths();

  return (
    <div className="shell py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: absoluteUrl("/"),
          description: "An open wiki for robotics stacks, domains, papers, and browser-local engineering tools.",
        }}
      />

      <section className="pb-8 pt-6">
        <p className="text-sm text-muted-foreground">{SITE_TAGLINE}</p>
        <h1 className="mt-3 max-w-3xl text-[2.4rem] leading-[1.1] md:text-[3.4rem]">All robotics in one place.</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
          {resources.length} stacks, {domains.length} domains, {paths.length} learning paths, and {wikiPapers.length} recent papers.
        </p>
        <div className="mt-2 max-w-xl">
          <HomeSearch />
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/explore" className="inline-flex h-10 items-center rounded-full border border-[#1b49ed] bg-[linear-gradient(180deg,#a9d2ff_0%,#4a9bff_55%,#1b49ed_100%)] px-5 text-sm font-medium text-white shadow-[0_8px_20px_rgba(0,0,0,0.12)]">Browse catalog</Link>
          <Link href="/start" className="inline-flex h-10 items-center rounded-full border border-black/20 bg-[linear-gradient(180deg,#ffffff_0%,#eef0f2_100%)] px-5 text-sm font-medium text-[#111111] shadow-[0_4px_12px_rgba(0,0,0,0.08)] dark:border-white/20 dark:bg-card dark:text-foreground dark:bg-none">Start here</Link>
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Domains</h2>
          <Link href="/domains" className="text-sm text-primary hover:underline">All domains</Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {domains.map((domain) => (
            <Link key={domain.slug} href={`/domains/${domain.slug}`} className="float-card p-5 hover:-translate-y-0.5">
              <h3 className="text-base">{domain.shortLabel}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{domain.tagline}</p>
              <p className="mt-3 text-xs text-muted-foreground">{resources.filter((item) => item.domain_group === domain.slug).length} stacks</p>
            </Link>
          ))}
          <Link href="/explore?group=core-stack" className="float-card p-5 hover:-translate-y-0.5">
            <h3 className="text-base">Core stack</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Shared middleware, simulation, perception, and control packages.</p>
            <p className="mt-3 text-xs text-muted-foreground">{resources.filter((item) => item.domain_group === "core-stack").length} stacks</p>
          </Link>
        </div>
      </section>

      <section className="mt-12 pb-6">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Learning paths</h2>
          <Link href="/learn" className="text-sm text-primary hover:underline">All paths</Link>
        </div>
        <ol className="mt-4 grid gap-3 md:grid-cols-2">
          {paths.map((path, index) => (
            <li key={path.slug}>
              <Link href={`/learn/${path.slug}`} className="float-card block h-full p-5 hover:-translate-y-0.5">
                <p className="font-mono text-xs text-muted-foreground">Path {index + 1} · {path.estimated_hours} hours</p>
                <h3 className="mt-1 text-base">{path.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{path.description}</p>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
