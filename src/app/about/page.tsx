import { PageIntro } from "@/components/page-intro";
import { USE_LABELS, catalogFixes, licenseCounts, resources, rosReleases } from "@/lib/catalog";

export const metadata = { title: "About" };

export default function AboutPage() {
  const counts = licenseCounts();
  return (
    <div className="shell py-8">
      <PageIntro kicker="Verification" title="Catalog verification">
        RoboAtlas is curated by Sarisa Sai Dinesh. This edition keeps the source catalog and corrects places where a badge, install note, or activity label disagreed with the recorded facts. The wiki is open source: MIT for code, CC BY-SA 4.0 for the catalog.
      </PageIntro>
      <div className="mt-6 overflow-x-auto border border-border">
        <table className="data-table">
          <thead>
            <tr>
              <th>License class</th>
              <th>Stacks</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(counts).map(([key, value]) => (
              <tr key={key}>
                <td>{USE_LABELS[key] || key.replaceAll("_", " ")}</td>
                <td className="tabular-nums">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="mt-10">
        <h2 className="text-lg">What was corrected</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-muted-foreground">
          <li>ZED ROS 2 wrapper is no longer marked fully open source, because the notes already require the proprietary Stereolabs SDK.</li>
          <li>nuScenes devkit code stays Apache-2.0, and the dataset media is labeled non-commercial.</li>
          <li>BlueOS is labeled AGPL-3.0-only, which is OSI-approved, with the optional commercial license called out.</li>
          <li>Nav2 SPDX now lists the multi-license set recorded in its own license note.</li>
          <li>Articulated Robotics has no SPDX, so it displays as not verified.</li>
          <li>Install notes no longer show raw backticks.</li>
          <li>Kilted, Iron, Foxy, and ROS 1 entries are marked as ended releases. New work is pointed at Jazzy or Lyrical.</li>
          <li>Repositories with no recent push are labeled quiet upstream instead of being left as unknown.</li>
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">{catalogFixes.fixes.length} catalog fields were rewritten during import. The catalog now holds {resources.length} stacks. Star counts and push dates are the values stored on each record. Human verification dates are empty on these records, so the catalog check is an upstream metadata check, not a field trial. Deployment notes on the domain pages have no source URL, so they are labeled as reported rather than audited here.</p>
      </section>
      <section className="mt-10 pb-6">
        <h2 className="text-lg">ROS 2 release status</h2>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table min-w-[640px]">
            <thead>
              <tr>
                <th>Release</th>
                <th>Status</th>
                <th>Ubuntu</th>
                <th>Support ends</th>
              </tr>
            </thead>
            <tbody>
              {rosReleases.map((release) => (
                <tr key={release.id}>
                  <td>{release.name}</td>
                  <td>{release.status}</td>
                  <td>{release.ubuntuTarget}</td>
                  <td>{release.eolDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <p className="text-sm text-muted-foreground">{resources.length} stacks remain in the public catalog.</p>
    </div>
  );
}
