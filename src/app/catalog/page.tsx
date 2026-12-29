import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { domains, resources } from "@/lib/catalog";
import { landmarkPapers, wikiPapers } from "@/lib/feeds";
import { libraryItems } from "@/lib/library";
import { CATALOG_CHECKED, GITHUB_CATALOG_URL } from "@/lib/site";

export const metadata = { title: "Catalog" };

const DOMAIN_ORDER = ["ground", "air", "water", "space", "humanoids", "core-stack"] as const;

export default function CatalogPage() {
  const library = libraryItems();

  return (
    <div className="shell py-8">
      <PageIntro kicker={`Maintained catalog · checked ${CATALOG_CHECKED}`} title="RoboAtlas catalog">
        This is the maintained robotics list behind the wiki: stacks by domain, books, courses, library records, and recent papers. Each row keeps the recorded license, activity, and source URL.
      </PageIntro>

      <section className="mt-6 grid gap-3 md:grid-cols-2">
        <article className="float-card p-5">
          <h2 className="text-base">RoboAtlas repository</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            RoboAtlas is its own maintained list. Contributors are Sai Dinesh Sarisa and SARISA Robotics. SARISA Robotics is a separate repository. Records are stored as data, the README is generated, and a weekly check probes the public URLs.
          </p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            <a href="https://github.com/Dinesh25s" className="text-primary hover:underline" rel="noreferrer">Sai Dinesh Sarisa</a>
            {" · "}
            <a href="https://github.com/sarisarobotics" className="text-primary hover:underline" rel="noreferrer">SARISA Robotics</a>
          </p>
          {GITHUB_CATALOG_URL ? (
            <p className="mt-3 text-sm">
              <a href={GITHUB_CATALOG_URL} className="text-primary hover:underline" rel="noreferrer">
                Open RoboAtlas on GitHub
              </a>
            </p>
          ) : (
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              The RoboAtlas GitHub link appears here once that repository is published.
            </p>
          )}
          <p className="mt-3 text-sm">
            <a href="https://github.com/sarisarobotics/sarisarobotics" className="text-primary hover:underline" rel="noreferrer">
              Open the separate SARISA Robotics repository
            </a>
          </p>
        </article>
        <article className="float-card p-5">
          <h2 className="text-base">Licenses</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Scripts and schemas use MIT. The curated catalog uses CC BY-SA 4.0, so a shared copy keeps credit to RoboAtlas and stays under the same license.
          </p>
          <p className="mt-3 text-sm">
            <Link href="/open-source" className="text-primary hover:underline">Read the license notes</Link>
            {" · "}
            <Link href="/support" className="text-primary hover:underline">Support the catalog</Link>
          </p>
        </article>
      </section>

      {DOMAIN_ORDER.map((slug) => {
        const rows = resources.filter((resource) => resource.domain_group === slug);
        const domain = domains.find((item) => item.slug === slug);
        const label = slug === "core-stack" ? "Core stack" : domain?.shortLabel || slug;
        return (
          <section key={slug} className="mt-12">
            <h2 className="text-lg">{label}</h2>
            {domain ? <p className="mt-2 text-sm text-muted-foreground">{domain.tagline}</p> : null}
            <ul className="mt-3 divide-y divide-border border border-border">
              {rows.map((resource) => (
                <li key={resource.slug} className="px-4 py-3">
                  <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between">
                    <Link href={`/resources/${resource.slug}`} className="text-sm font-medium text-primary hover:underline">
                      {resource.title}
                    </Link>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {resource.license_spdx || "license not verified"} · {resource.activity || "status not recorded"}
                    </p>
                  </div>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{resource.short_description}</p>
                  {resource.github_url || resource.source_url ? (
                    <a
                      href={resource.github_url || resource.source_url}
                      className="mt-1 inline-block text-xs text-primary hover:underline"
                      rel="noreferrer"
                    >
                      Source
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section className="mt-12">
        <h2 className="text-lg">Books and courses</h2>
        {domains.map((domain) => (
          <div key={domain.slug} className="mt-6">
            <h3 className="text-base">{domain.name}</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6">
              {domain.books.map((book) => {
                const href = "url" in book && book.url ? book.url : "companionUrl" in book ? book.companionUrl : "";
                return (
                  <li key={book.title}>
                    Book: {href ? <a href={href} className="text-primary hover:underline" rel="noreferrer">{book.title}</a> : book.title}
                    {book.note ? ` — ${book.note}` : ""}
                  </li>
                );
              })}
              {domain.courses.map((course) => (
                <li key={course.title}>
                  Course: {course.url ? <a href={course.url} className="text-primary hover:underline" rel="noreferrer">{course.title}</a> : course.title}
                  {course.note ? ` — ${course.note}` : ""}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Library</h2>
          <Link href="/library" className="text-sm text-primary hover:underline">Open the library</Link>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{library.length} library records, including foundations, courses, docs, simulators, and books.</p>
      </section>

      <section className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Landmark papers</h2>
          <Link href="/wiki/papers/landmark" className="text-sm text-primary hover:underline">Landmark papers view</Link>
        </div>
        <ul className="mt-3 divide-y divide-border border border-border">
          {landmarkPapers.map((paper) => (
            <li key={paper.id} className="px-4 py-3">
              <a href={paper.url} className="text-sm font-medium text-primary underline underline-offset-2" rel="noreferrer">{paper.title}</a>
              <p className="mt-1 text-xs text-muted-foreground">{paper.why}</p>
              <p className="mt-1 text-xs text-muted-foreground">{paper.published} · {paper.authors.join(", ")}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 pb-6">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Recent papers</h2>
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
