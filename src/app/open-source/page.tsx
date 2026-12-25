import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { GITHUB_CATALOG_URL } from "@/lib/site";

export const metadata = { title: "Open source" };

export default function OpenSourcePage() {
  return (
    <div className="shell py-8">
      <PageIntro kicker="Open source" title="How RoboAtlas is licensed">
        The site is free to read. Code and curated catalog data use two licenses, the same split used by open wikis and open-source software.
      </PageIntro>

      <section className="mt-6 grid gap-3 md:grid-cols-2">
        <article className="float-card p-5">
          <h2 className="text-base">Code: MIT</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            The Next.js app, UI, schemas, and scripts are MIT licensed. You can reuse and modify them if you keep the copyright notice.
          </p>
        </article>
        <article className="float-card p-5">
          <h2 className="text-base">Catalog: CC BY-SA 4.0</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Wiki articles and the structured dataset are CC BY-SA 4.0. Republish or train on that catalog only with attribution to RoboAtlas, and share adaptations under the same license.
          </p>
        </article>
      </section>

      <section className="mt-10">
        <h2 className="text-lg">What the wiki stores</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-muted-foreground">
          <li>The existing catalog of stacks, domains, paths, and library records.</li>
          <li>Public arXiv titles, authors, dates, and links for recent `cs.RO` papers.</li>
          <li>GitHub URLs already attached to catalog stacks, with the recorded star counts and activity labels.</li>
        </ul>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
          The ingest script does not copy paper abstracts, books, or repository source. A new record needs a public URL that can be checked.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-lg">Repositories</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-muted-foreground">
          <li>
            RoboAtlas is its own repository. Contributors are{" "}
            <a href="https://github.com/Dinesh25s" className="text-primary hover:underline" rel="noreferrer">Sai Dinesh Sarisa</a>
            {" and "}
            <a href="https://github.com/sarisarobotics" className="text-primary hover:underline" rel="noreferrer">SARISA Robotics</a>
            . It holds the robotics list of stacks, books, courses, and papers.
            {GITHUB_CATALOG_URL ? (
              <>
                {" "}
                <a href={GITHUB_CATALOG_URL} className="text-primary hover:underline" rel="noreferrer">Open RoboAtlas on GitHub</a>
              </>
            ) : (
              <>
                {" "}
                <Link href="/catalog" className="text-primary hover:underline">Read the RoboAtlas list on this wiki</Link>
                . The GitHub link is attached here once the RoboAtlas repository is published.
              </>
            )}
          </li>
          <li>
            SARISA Robotics is a separate repository.
            {" "}
            <a href="https://github.com/sarisarobotics/sarisarobotics" className="text-primary hover:underline" rel="noreferrer">
              sarisarobotics/sarisarobotics
            </a>
          </li>
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-lg">How to contribute</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
          Correct a license, ROS release, or dead link in the matching file under `src/data/`. Keep archived projects marked instead of deleting the history. See `CONTRIBUTING.md` in the project source.
        </p>
        <p className="mt-4 text-sm">
          <Link href="/support" className="text-primary hover:underline">Support this wiki</Link>
          {" · "}
          <Link href="/about" className="text-primary hover:underline">Read the verification notes</Link>
        </p>
      </section>
    </div>
  );
}
