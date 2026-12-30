import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { atlasDomains, domainCounts } from "@/lib/atlas";
import { resources } from "@/lib/catalog";

export const metadata = { title: "Domains" };

export default function DomainsPage() {
  const domains = atlasDomains();

  return (
    <div className="shell py-10">
      <PageIntro kicker="Domains" title="Every robot family, with its full catalog">
        Core, Ground, Air, Water, Space, and Humanoids. Each domain page lists every stack in that group, plus free books, papers, learning paths, guides, and lab recipes. The catalog currently holds {resources.length} stacks.
      </PageIntro>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {domains.map((domain) => {
          const counts = domainCounts(domain.slug);
          return (
            <Link key={domain.slug} href={`/domains/${domain.slug}`} className="float-card p-5 hover:-translate-y-0.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{domain.code}</p>
              <h2 className="mt-2 text-2xl">{domain.name}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{domain.tagline}</p>
              <p className="mt-4 text-xs text-muted-foreground">
                {counts.stacks} stacks · {counts.books} {counts.books === 1 ? "book" : "books"} · {counts.papers} landmark {counts.papers === 1 ? "paper" : "papers"} · {counts.recipes} {counts.recipes === 1 ? "recipe" : "recipes"}
              </p>
            </Link>
          );
        })}
      </div>
      <p className="mt-8 text-sm text-muted-foreground">
        Learning paths stay on <Link href="/learn" className="text-primary hover:underline">/learn</Link>. Recent papers stay on <Link href="/wiki/papers" className="text-primary hover:underline">/wiki/papers</Link>. Both also appear on each domain page.
      </p>
    </div>
  );
}
