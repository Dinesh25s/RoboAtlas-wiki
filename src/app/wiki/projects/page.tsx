import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { FEEDS_CHECKED, wikiRepositories } from "@/lib/feeds";

export const metadata = { title: "Open-source projects" };

export default function WikiProjectsPage() {
  return (
    <div className="shell py-8">
      <PageIntro kicker={`GitHub records · catalog check ${FEEDS_CHECKED}`} title="Open-source robotics projects">
        Each row is a catalog stack with a GitHub URL. Star counts and activity labels are the values stored on the catalog record. Open the catalog record for ROS and license notes.
      </PageIntro>
      {wikiRepositories.length === 0 ? (
        <p className="mt-6 border border-border px-4 py-8 text-sm text-muted-foreground">No GitHub records are loaded.</p>
      ) : (
        <div className="mt-6 overflow-x-auto border border-border">
          <table className="data-table min-w-[860px]">
            <thead>
              <tr>
                <th>Project</th>
                <th>Stars</th>
                <th>License</th>
                <th>Activity</th>
                <th>Last recorded push</th>
              </tr>
            </thead>
            <tbody>
              {wikiRepositories.map((repo) => (
                <tr key={repo.id}>
                  <td>
                    <Link href={repo.href} className="font-medium hover:underline">{repo.title}</Link>
                    <div className="mt-0.5 text-xs">
                      <a href={repo.url} className="text-primary hover:underline" rel="noreferrer">{repo.url.replace("https://github.com/", "")}</a>
                    </div>
                  </td>
                  <td className="tabular-nums">{repo.stars ?? "Not recorded"}</td>
                  <td>{repo.license || "Not verified"}</td>
                  <td>{repo.status}</td>
                  <td className="font-mono text-xs">{repo.pushed || "Not recorded"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
