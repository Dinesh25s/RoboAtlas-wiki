import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { guides } from "@/lib/catalog";
import { orderedPaths } from "@/lib/library";

export const metadata = { title: "Learn" };

export default function LearnPage() {
  const paths = orderedPaths();

  return (
    <div className="shell py-8">
      <PageIntro kicker="Learning paths" title="Learning tracks">
        Eight paths, each with a step count and an hour estimate. Open a path to follow the same step layout through to the next step.
      </PageIntro>
      <p className="mt-2 text-sm">
        <Link href="/start" className="text-primary hover:underline">New here? Open the start path</Link>
      </p>
      <ol className="mt-6 grid gap-3 md:grid-cols-2">
        {paths.map((path, index) => (
          <li key={path.slug}>
            <Link href={`/learn/${path.slug}`} className="float-card block h-full p-5 hover:-translate-y-0.5">
              <p className="font-mono text-xs text-muted-foreground">Path {index + 1} · {path.difficulty_level} · {path.estimated_hours} hours · {path.outcomes.length} steps</p>
              <h2 className="mt-1 text-lg">{path.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{path.description}</p>
            </Link>
          </li>
        ))}
      </ol>
      <section className="mt-10 pb-6">
        <h2 className="text-lg">Engineering guides</h2>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {guides.map((guide) => (
            <li key={guide.slug} className="float-card p-4">
              <Link href={`/guides/${guide.slug}`} className="text-base font-medium hover:underline">{guide.title}</Link>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{guide.summary}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
