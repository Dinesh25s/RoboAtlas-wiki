import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { guides, learningPaths } from "@/lib/catalog";

export const metadata = { title: "Learn" };

export default function LearnPage() {
  return (
    <div className="shell py-8">
      <PageIntro kicker="Learning paths" title="Learning tracks">
        Eight tracks. Milestones stay in this browser. Guides sit beside the catalog packages they depend on.
      </PageIntro>
      <div className="mt-6 overflow-x-auto border border-border">
        <table className="data-table min-w-[720px]">
          <thead>
            <tr>
              <th>Track</th>
              <th>Level</th>
              <th>Hours</th>
              <th>Milestones</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {learningPaths.map((path, index) => (
              <tr key={path.slug}>
                <td>
                  <Link href={`/learn/${path.slug}`}>{path.title}</Link>
                  <div className="text-xs text-muted-foreground">Track {index + 1}</div>
                </td>
                <td>{path.difficulty_level}</td>
                <td className="tabular-nums">{path.estimated_hours}</td>
                <td className="tabular-nums">{path.outcomes.length}</td>
                <td>{path.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
