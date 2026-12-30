import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { shelfBooks } from "@/lib/books";
import { resources } from "@/lib/catalog";
import { labRecipes } from "@/lib/lab";
import { GITHUB_CATALOG_URL, GITHUB_SITE_URL } from "@/lib/site";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="shell py-10">
      <PageIntro kicker="About" title="An open atlas for robotics">
        RoboAtlas keeps stacks, free books, papers, lab recipes, and local tools in one catalog. The wiki is maintained by Sai Dinesh Sarisa and SARISA Robotics.
      </PageIntro>

      <section className="mt-4 grid gap-3 md:grid-cols-3">
        <article className="float-card p-5">
          <h2 className="text-lg">Mission</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Put the working robotics catalog in one place: what a stack is, which domain it belongs to, which free book to read, and which lab recipe to try first.</p>
        </article>
        <article className="float-card p-5">
          <h2 className="text-lg">What is checked</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{resources.length} stacks, {shelfBooks.length} free books, and {labRecipes.length} recipes. License badges, ended ROS releases, and quiet repositories stay visible. Human hardware trials are not claimed.</p>
        </article>
        <article className="float-card p-5">
          <h2 className="text-lg">Maintainer</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Sai Dinesh Sarisa, with SARISA Robotics. Catalog corrections belong in the public repositories.</p>
        </article>
      </section>

      <section className="mt-10">
        <h2 className="text-xl">How the catalog is maintained</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
          Stack facts live in the wiki data files and are copied to the separate catalog repository. Landmark papers stay apart from the daily arXiv feed. Library books are listed only when the official author, university, or project page hosts a free legal edition. Lab bill-of-materials figures are planning estimates.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl">Contribute</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6">
          <li>Edit the matching file under <span className="font-mono">src/data/</span>.</li>
          <li>Keep every catalog stack. Mark a dead project instead of deleting its history.</li>
          <li>Run <span className="font-mono">npm run validate</span> and <span className="font-mono">npm run build</span>.</li>
          <li>Open a pull request that names the source URL for each changed fact.</li>
        </ol>
        <p className="mt-4 text-sm">
          <Link href="/open-source" className="text-primary hover:underline">Read the license notes</Link>
        </p>
      </section>

      <section className="mt-10 pb-8">
        <h2 className="text-xl">Repositories</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {GITHUB_SITE_URL ? <li><a href={GITHUB_SITE_URL} className="text-primary hover:underline" rel="noreferrer">Wiki on GitHub</a></li> : null}
          {GITHUB_CATALOG_URL ? <li><a href={GITHUB_CATALOG_URL} className="text-primary hover:underline" rel="noreferrer">Catalog on GitHub</a></li> : null}
          <li><a href="https://github.com/Dinesh25s" className="text-primary hover:underline" rel="noreferrer">Sai Dinesh Sarisa on GitHub</a></li>
          <li><a href="https://github.com/sarisarobotics" className="text-primary hover:underline" rel="noreferrer">SARISA Robotics on GitHub</a></li>
        </ul>
      </section>
    </div>
  );
}
