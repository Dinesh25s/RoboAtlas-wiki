import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchitectureStrip } from "@/components/architecture-strip";
import { Breadcrumb } from "@/components/breadcrumb";
import { DomainExplorer } from "@/components/domain-explorer";
import { JsonLd } from "@/components/json-ld";
import {
  atlasDomains,
  getAtlasDomain,
  guidesForDomain,
  landmarkForDomain,
  pathsForDomain,
  physicalDomain,
  recentPapers,
  recipesForDomain,
  shelfBooksForDomain,
  stacksForDomain,
} from "@/lib/atlas";
import { architectures } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/site";
import { DOMAIN_DEPTH, DOMAIN_MIDDLEWARE } from "@/lib/trust";

const DOMAIN_ARCHITECTURE: Record<string, string> = {
  ground: "autonomous-mobile-robot-nav2",
  air: "gps-denied-px4-uav-autonomy",
  water: "underwater-auv-and-space-robotics-stack",
  space: "underwater-auv-and-space-robotics-stack",
  humanoids: "gpu-rl-legged-sim-to-real",
};

export function generateStaticParams() {
  return atlasDomains().map((domain) => ({ slug: domain.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: getAtlasDomain(slug)?.name || "Domain" };
}

export default async function DomainPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const atlas = getAtlasDomain(slug);
  if (!atlas) notFound();

  const physical = physicalDomain(slug);
  const stacks = stacksForDomain(slug);
  const books = shelfBooksForDomain(slug);
  const landmark = landmarkForDomain(slug);
  const papers = recentPapers().slice(0, 6);
  const paths = pathsForDomain(slug);
  const guides = guidesForDomain(slug);
  const recipes = recipesForDomain(slug);
  const architecture = architectures.find((item) => item.slug === DOMAIN_ARCHITECTURE[slug]);

  return (
    <div className="shell py-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TechArticle",
          headline: atlas.name,
          description: atlas.deck,
          url: absoluteUrl(`/domains/${atlas.slug}`),
        }}
      />
      <Breadcrumb items={[{ href: "/domains", label: "Domains" }, { label: atlas.shortLabel }]} />
      <header className="border-b border-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
          {atlas.code}
          {physical ? ` · ${DOMAIN_DEPTH[physical.slug]} · ${DOMAIN_MIDDLEWARE[physical.slug]}` : " · Shared software"}
        </p>
        <h1 className="mt-2 text-[2.2rem] leading-tight">{atlas.name}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{atlas.deck}</p>
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          {slug !== "core-stack" ? <Link href={`/labs/${slug}`} className="text-primary hover:underline">Open the {atlas.shortLabel.toLowerCase()} 3D bay</Link> : <Link href="/labs/ground" className="text-primary hover:underline">Open the 3D bays</Link>}
          <Link href="/library" className="text-primary hover:underline">Open the library</Link>
          <Link href="/lab" className="text-primary hover:underline">Open the lab</Link>
        </div>
      </header>

      {physical ? (
        <section className="mt-8">
          <h2 className="text-xl">What this domain has to survive</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{physical.primer.overview}</p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6">
            {physical.primer.physicsFocus.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      ) : (
        <section className="mt-8">
          <h2 className="text-xl">Shared software</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
            Core holds the middleware, simulators, perception libraries, and learning stacks that Ground, Air, Water, Space, and Humanoids all borrow. Every core stack is listed below.
          </p>
        </section>
      )}

      <section id="stacks" className="mt-10">
        <h2 className="text-xl">All stacks</h2>
        <p className="mt-2 text-sm text-muted-foreground">Every catalog record in this domain group. Filter by type, sort, and switch between cards and a table.</p>
        <div className="mt-4">
          <DomainExplorer resources={stacks} />
        </div>
      </section>

      <section id="books" className="mt-12">
        <h2 className="text-xl">Free books</h2>
        {books.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No shelf book is tagged to this domain yet. The full shelf is in the Library.</p>
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {books.map((book) => (
              <li key={book.id}>
                <Link href={`/library/${book.id}`} className="float-card block p-4 hover:-translate-y-0.5">
                  <h3 className="text-base">{book.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{book.authors.join(", ")} · {book.license}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section id="papers" className="mt-12">
        <h2 className="text-xl">Papers</h2>
        <h3 className="mt-4 text-base">Landmark papers</h3>
        {landmark.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No landmark paper is tagged to this domain. The full landmark list is on the papers page.</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {landmark.map((paper) => (
              <li key={paper.id} className="float-card p-4">
                <a href={paper.url} className="font-medium text-primary hover:underline" rel="noreferrer">{paper.title}</a>
                <p className="mt-2 text-sm text-muted-foreground">{paper.why}</p>
              </li>
            ))}
          </ul>
        )}
        <h3 className="mt-6 text-base">Recent cs.RO papers</h3>
        <p className="mt-2 text-sm text-muted-foreground">The daily feed is field-wide. These latest titles stay reachable from every domain.</p>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {papers.map((paper) => (
            <li key={paper.id} className="float-card p-4">
              <a href={paper.url} className="font-medium hover:underline" rel="noreferrer">{paper.title}</a>
              <p className="mt-2 text-xs text-muted-foreground">{paper.published}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm"><Link href="/wiki/papers" className="text-primary hover:underline">Open the full papers list</Link></p>
      </section>

      <section id="learn" className="mt-12">
        <h2 className="text-xl">Learning paths and guides</h2>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {paths.map((path) => (
            <li key={path.slug}>
              <Link href={`/learn/${path.slug}`} className="float-card block p-4 hover:-translate-y-0.5">
                <p className="font-mono text-xs text-muted-foreground">{path.estimated_hours} hours · {path.difficulty_level}</p>
                <h3 className="mt-1 text-base">{path.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{path.description}</p>
              </Link>
            </li>
          ))}
        </ul>
        {guides.length > 0 ? (
          <ul className="mt-4 grid gap-2">
            {guides.map((guide) => (
              <li key={guide.slug}>
                <Link href={`/guides/${guide.slug}`} className="text-sm text-primary hover:underline">{guide.title}</Link>
                <span className="text-sm text-muted-foreground"> — {guide.summary}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section id="lab" className="mt-12">
        <h2 className="text-xl">Lab recipes</h2>
        {recipes.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No recipe is tagged to this domain. The lab index lists every recipe.</p>
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {recipes.map((recipe) => (
              <li key={recipe.id}>
                <Link href={`/lab/${recipe.id}`} className="float-card block p-4 hover:-translate-y-0.5">
                  <p className="font-mono text-xs text-muted-foreground">{recipe.difficulty} · {recipe.time}</p>
                  <h3 className="mt-1 text-base">{recipe.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{recipe.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {physical ? (
        <section className="mt-12">
          <h2 className="text-xl">Failure modes</h2>
          <div className="mt-3 overflow-x-auto border border-border">
            <table className="data-table min-w-[760px]">
              <thead>
                <tr>
                  <th>Failure</th>
                  <th>Symptom</th>
                  <th>Mitigation</th>
                </tr>
              </thead>
              <tbody>
                {physical.failureModes.map((mode) => (
                  <tr key={mode.title}>
                    <td className="font-medium">{mode.title}</td>
                    <td>{mode.symptom}</td>
                    <td>{mode.mitigation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {architecture ? (
        <section className="mt-12 pb-8">
          <h2 className="text-xl">Where it is used</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{architecture.summary}</p>
          <ArchitectureStrip title={architecture.title} layers={architecture.layers} />
        </section>
      ) : <div className="pb-8" />}
    </div>
  );
}
