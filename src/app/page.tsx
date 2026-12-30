import Link from "next/link";
import { HomeHero } from "@/components/home-hero-client";
import { JsonLd } from "@/components/json-ld";
import { atlasDomains, domainCounts } from "@/lib/atlas";
import { featuredBooks, shelfBooks } from "@/lib/books";
import { resources } from "@/lib/catalog";
import { landmarkPapers, wikiPapers } from "@/lib/feeds";
import { bomTotals, formatUsd, labRecipes } from "@/lib/lab";
import { absoluteUrl, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export default function HomePage() {
  const domains = atlasDomains();
  const featured = labRecipes[1] || labRecipes[0];
  const books = featuredBooks();
  const papers = wikiPapers.slice(0, 4);
  const totals = featured ? bomTotals(featured) : null;

  return (
    <div>
      <section className="relative min-h-[76vh] overflow-hidden border-b border-border bg-[#050505] text-white">
        <HomeHero />
        <div className="relative z-10 mx-auto flex min-h-[76vh] w-[min(1520px,calc(100%-1.5rem))] flex-col justify-end gap-6 px-1 pb-8 pt-24">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4285f4]">{SITE_TAGLINE}</p>
            <h1 className="mt-3 text-[2.8rem] font-semibold leading-[0.96] md:text-[4.5rem]">Robotics <span className="text-white/50">atlas</span></h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-[#b3b3b3]">Checked stacks, free books, landmark papers, and a 3D lab. Read a domain, open a book, then inspect and size the hardware in the browser.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/lab" className="inline-flex h-10 items-center rounded-xl bg-[#1a73e8] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#4285f4]">Open the lab</Link>
              <Link href="/domains" className="inline-flex h-10 items-center rounded-xl border border-[#3a3a3a] bg-[#0b0b0b] px-5 text-sm font-semibold text-white transition-colors hover:border-white">Browse domains</Link>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {[
              [resources.length, "Stacks"],
              [shelfBooks.length, "Free books"],
              [wikiPapers.length + landmarkPapers.length, "Papers"],
              [labRecipes.length, "Lab recipes"],
              [domains.length, "Domains"],
            ].map(([value, label]) => (
              <div key={String(label)} className="rounded-xl border border-[#262626] bg-[#0b0b0b]/92 px-4 py-3">
                <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#9a9a9a]">{label}</dt>
                <dd className="mt-1 font-mono text-3xl font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <div className="shell py-10">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            url: absoluteUrl("/"),
            description: "An open wiki for robotics stacks, domains, papers, and browser-local engineering tools.",
          }}
        />

        <section className="pb-8">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {[
              ["/domains", "Domains", "Every stack, grouped by robot family."],
              ["/library", "Library", "Free books you can open and read."],
              ["/lab", "Lab", "Build, wire, code, and tune in 3D."],
              ["/tools", "Tools", "Local calculators and checkers."],
              ["/about", "About", "How the catalog is kept."],
            ].map(([href, title, detail]) => (
              <Link key={href} href={href} className="float-card flex min-h-32 flex-col justify-between p-5 transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <h2 className="text-xl">{title}</h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{detail}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-4">
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-2xl">Domains</h2>
            <Link href="/domains" className="text-sm font-medium text-primary hover:underline">All domains</Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {domains.map((domain) => {
              const counts = domainCounts(domain.slug);
              return (
                <Link key={domain.slug} href={`/domains/${domain.slug}`} className="float-card p-5 transition-colors hover:border-foreground">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-primary">{domain.code}</p>
                  <h3 className="mt-2 text-lg">{domain.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{domain.tagline}</p>
                  <p className="mt-3 font-mono text-xs text-muted-foreground">{counts.stacks} stacks · {counts.books} {counts.books === 1 ? "book" : "books"} · {counts.recipes} {counts.recipes === 1 ? "recipe" : "recipes"}</p>
                </Link>
              );
            })}
          </div>
        </section>

        {featured && totals ? (
          <section className="mt-12">
            <div className="flex items-end justify-between gap-3">
              <h2 className="text-2xl">Featured lab recipe</h2>
              <Link href="/lab" className="text-sm font-medium text-primary hover:underline">All recipes</Link>
            </div>
            <Link href={`/lab/${featured.id}`} className="float-card mt-4 block p-6 transition-colors hover:border-foreground">
              <p className="font-mono text-xs text-muted-foreground">{featured.domain} · {featured.difficulty} · {featured.time}</p>
              <h3 className="mt-2 text-xl">{featured.title}</h3>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{featured.summary}</p>
              <p className="mt-4 font-mono text-xs text-muted-foreground">Planning BOM {formatUsd(totals.costUsd)} · {totals.massG} g · {totals.powerW.toFixed(1)} W</p>
            </Link>
          </section>
        ) : null}

        <section className="mt-12">
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-2xl">Library shelf</h2>
            <Link href="/library" className="text-sm font-medium text-primary hover:underline">Open the shelves</Link>
          </div>
          <div className="mt-4 overflow-x-auto pb-2">
            <div className="flex min-w-max items-end gap-2 px-1">
              {books.map((book) => (
                <Link
                  key={book.id}
                  href={`/library/${book.id}`}
                  className="relative flex items-end justify-center rounded-t-sm px-1 shadow-md transition-transform hover:-translate-y-2"
                  style={{ width: book.spine.width, height: book.spine.height, background: book.spine.bg, color: book.spine.fg }}
                  aria-label={`${book.title} by ${book.authors.join(", ")}`}
                >
                  <span className="book-spine px-1 text-[11px] font-medium leading-tight">{book.title}</span>
                </Link>
              ))}
            </div>
            <div className="shelf-board mt-0" />
          </div>
        </section>

        <section className="mt-12 pb-8">
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-2xl">Latest papers</h2>
            <Link href="/wiki/papers" className="text-sm font-medium text-primary hover:underline">All papers</Link>
          </div>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {papers.map((paper) => (
              <li key={paper.id}>
                <a href={paper.url} className="float-card block h-full p-4 transition-colors hover:border-foreground" rel="noreferrer">
                  <p className="font-mono text-[11px] text-muted-foreground">{paper.published} · {paper.id}</p>
                  <h3 className="mt-2 text-base leading-6">{paper.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{paper.authors.slice(0, 3).join(", ")}</p>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
