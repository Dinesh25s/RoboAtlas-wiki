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
        Start with the foundations and simulation, then ROS 2, then one robot domain. Milestones stay in this browser. Guides sit beside the catalog packages they depend on.
      </PageIntro>
      <p className="mt-2 text-sm">
        <Link href="/start" className="text-primary hover:underline">New here? Open the start path</Link>
      </p>
      <ol className="mt-6 grid gap-3">
        {paths.map((path, index) => (
          <li key={path.slug} className="float-card p-5">
            <p className="font-mono text-[11px] text-muted-foreground">
              Step {index + 1} · {path.difficulty_level} · {path.estimated_hours} hours · {path.outcomes.length} milestones
            </p>
            <h2 className="mt-1 text-lg">
              <Link href={`/learn/${path.slug}`} className="hover:underline">{path.title}</Link>
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{path.description}</p>
            <p className="mt-2 text-sm text-muted-foreground">For {path.target_audience}</p>
            <p className="mt-3 text-sm">{path.outcomes[0]}</p>
          </li>
        ))}
      </ol>
      <section className="mt-10 pb-6">
        <h2 className="text-lg">Engineering guides</h2>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table min-w-[680px]">
            <thead>
              <tr>
                <th>Guide</th>
                <th>Level</th>
                <th>Minutes</th>
                <th>Summary</th>
              </tr>
            </thead>
            <tbody>
              {guides.map((guide) => (
                <tr key={guide.slug}>
                  <td><Link href={`/guides/${guide.slug}`}>{guide.title}</Link></td>
                  <td>{guide.difficulty_level}</td>
                  <td className="tabular-nums">{guide.estimated_minutes}</td>
                  <td>{guide.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
