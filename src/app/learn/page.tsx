import Link from "next/link";
import { guides, learningPaths } from "@/lib/catalog";

export const metadata = { title: "Learn" };

export default function LearnPage() {
  return (
    <div className="shell py-10">
      <p className="text-sm font-medium text-primary">Learning paths</p>
      <h1 className="mt-2 max-w-3xl text-4xl sm:text-5xl">Eight tracks. Each one ends in something you can run.</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">Milestones stay in this browser. Guides sit beside the catalog packages they depend on.</p>
      <div className="mt-8 grid gap-4">
        {learningPaths.map((path, index) => (
          <Link key={path.slug} href={`/learn/${path.slug}`} className="panel grid gap-4 p-6 md:grid-cols-[120px_1fr_auto]">
            <div className="text-sm font-medium text-primary">Track {index + 1}</div>
            <div>
              <h2 className="text-2xl">{path.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{path.description}</p>
              <p className="mt-3 text-sm text-muted-foreground">{path.difficulty_level} · {path.estimated_hours} hours · {path.outcomes.length} milestones</p>
            </div>
            <span className="text-sm font-medium text-primary">Open track</span>
          </Link>
        ))}
      </div>
      <section className="mt-12">
        <h2 className="text-3xl">Engineering guides</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {guides.map((guide) => (
            <Link key={guide.slug} href={`/guides/${guide.slug}`} className="panel p-5">
              <p className="text-sm text-muted-foreground">{guide.difficulty_level} · {guide.estimated_minutes} min</p>
              <h3 className="mt-2 text-xl">{guide.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{guide.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
