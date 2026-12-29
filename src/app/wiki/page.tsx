import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { coreStackSlugs, domains, learningPaths, resources, resourcesBySlugs } from "@/lib/catalog";
import { FEEDS_CHECKED, landmarkPapers, wikiPapers, wikiRepositories } from "@/lib/feeds";
import { libraryItems } from "@/lib/library";

export const metadata = { title: "Wiki" };

export default function WikiPage() {
  const library = libraryItems();
  const core = resourcesBySlugs(coreStackSlugs);

  return (
    <div className="shell py-8">
      <PageIntro kicker={`Open wiki · feeds checked ${FEEDS_CHECKED}`} title="Robotics encyclopedia">
        RoboAtlas keeps the catalog, domain plates, library, papers, and GitHub records in one index. Each article points at a source that was checked. Paper abstracts and repository code stay on the original site.
      </PageIntro>

      <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <Link href="/domains" className="float-card p-5 hover:-translate-y-0.5">
          <p className="font-mono text-[11px] text-muted-foreground">Domains</p>
          <h2 className="mt-1 text-base">{domains.length} robot types</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Ground, air, water, space, and humanoids, plus the shared core stack.</p>
        </Link>
        <Link href="/explore" className="float-card p-5 hover:-translate-y-0.5">
          <p className="font-mono text-[11px] text-muted-foreground">Stacks</p>
          <h2 className="mt-1 text-base">{resources.length} catalog records</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">License, ROS support, activity, and the known bring-up gotcha.</p>
        </Link>
        <Link href="/wiki/papers" className="float-card p-5 hover:-translate-y-0.5">
          <p className="font-mono text-[11px] text-muted-foreground">Research</p>
          <h2 className="mt-1 text-base">{landmarkPapers.length} landmark papers</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{wikiPapers.length} recent cs.RO titles sit in a separate daily feed.</p>
        </Link>
        <Link href="/wiki/projects" className="float-card p-5 hover:-translate-y-0.5">
          <p className="font-mono text-[11px] text-muted-foreground">Projects</p>
          <h2 className="mt-1 text-base">{wikiRepositories.length} GitHub records</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Catalog repositories with recorded stars, license, and activity.</p>
        </Link>
        <Link href="/catalog" className="float-card p-5 hover:-translate-y-0.5">
          <p className="font-mono text-[11px] text-muted-foreground">Catalog</p>
          <h2 className="mt-1 text-base">Maintained RoboAtlas list</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Stacks, books, courses, library records, and papers in one maintained index.</p>
        </Link>
      </div>

      <section className="mt-12">
        <h2 className="text-lg">Domain articles</h2>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table">
            <thead>
              <tr>
                <th>Article</th>
                <th>Stacks</th>
                <th>Focus</th>
              </tr>
            </thead>
            <tbody>
              {domains.map((domain) => (
                <tr key={domain.slug}>
                  <td><Link href={`/domains/${domain.slug}`}>{domain.name}</Link></td>
                  <td className="tabular-nums">{domain.nativeResourceSlugs.length}</td>
                  <td className="text-muted-foreground">{domain.tagline}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-lg">Core stack</h2>
        <ul className="mt-3 grid gap-2 md:grid-cols-2">
          {core.map((resource) => (
            <li key={resource.slug}>
              <Link href={`/resources/${resource.slug}`} className="float-card block p-4 hover:-translate-y-0.5">
                <p className="text-sm font-medium">{resource.title}</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{resource.short_description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Learning</h2>
          <Link href="/library" className="text-sm text-primary hover:underline">Open the library</Link>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{library.length} library records and {learningPaths.length} paths.</p>
      </section>

      <section className="mt-12 pb-6">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Latest research titles</h2>
          <Link href="/wiki/papers" className="text-sm text-primary hover:underline">All papers</Link>
        </div>
        <ul className="mt-3 divide-y divide-border border border-border">
          {wikiPapers.slice(0, 8).map((paper) => (
            <li key={paper.id} className="px-4 py-3">
              <a href={paper.url} className="text-sm font-medium text-primary underline underline-offset-2" rel="noreferrer">{paper.title}</a>
              <p className="mt-1 text-xs text-muted-foreground">{paper.published} · {paper.authors.join(", ")}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
