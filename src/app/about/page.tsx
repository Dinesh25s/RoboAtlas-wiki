import { USE_LABELS, catalogFixes, licenseCounts, resources, rosReleases } from "@/lib/catalog";

export const metadata = { title: "About" };

export default function AboutPage() {
  const counts = licenseCounts();
  return (
    <div className="shell py-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal">Verification</p>
      <h1 className="mt-2 max-w-3xl text-4xl sm:text-6xl">Confidence before integration.</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">
        SARISA Robotics is curated by Sarisa Sai Dinesh. This edition keeps the source catalog and corrects places where a badge, install note, or activity label disagreed with the recorded facts.
      </p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(counts).map(([key, value]) => (
          <div key={key} className="panel p-4">
            <p className="font-mono text-xs uppercase text-muted-foreground">{USE_LABELS[key] || key.replaceAll("_", " ")}</p>
            <p className="mt-1 font-heading text-3xl">{value}</p>
          </div>
        ))}
      </div>
      <section className="mt-10">
        <h2 className="text-3xl">What was corrected</h2>
        <ul className="mt-4 space-y-2 text-sm leading-6 text-muted-foreground">
          <li>ZED ROS 2 wrapper is no longer marked fully open source, because the notes already require the proprietary Stereolabs SDK.</li>
          <li>nuScenes devkit code stays Apache-2.0, and the dataset media is labeled non-commercial.</li>
          <li>BlueOS is labeled AGPL-3.0-only, which is OSI-approved, with the optional commercial license called out.</li>
          <li>Nav2 SPDX now lists the multi-license set recorded in its own license note.</li>
          <li>Articulated Robotics has no SPDX, so it displays as not verified.</li>
          <li>Install notes no longer show raw backticks.</li>
          <li>Kilted, Iron, Foxy, and ROS 1 entries are marked as ended releases. New work is pointed at Jazzy or Lyrical.</li>
          <li>Repositories with no recent push are labeled quiet upstream instead of being left as unknown.</li>
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">{catalogFixes.fixes.length} catalog fields were rewritten during import. Star counts and push dates are the values recorded in the source catalog on 25 Dec 2026. Human verification dates are empty on these records, so the catalog check is an upstream metadata check, not a field trial. Deployment notes on the domain pages have no source URL, so they are labeled as reported rather than audited here.</p>
      </section>
      <section className="mt-10">
        <h2 className="text-3xl">ROS 2 release status</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-left font-mono text-xs uppercase text-muted-foreground">
                <th className="border-b border-border p-3">Release</th>
                <th className="border-b border-border p-3">Status</th>
                <th className="border-b border-border p-3">Ubuntu</th>
                <th className="border-b border-border p-3">Support ends</th>
              </tr>
            </thead>
            <tbody>
              {rosReleases.map((release) => (
                <tr key={release.id}>
                  <td className="border-b border-border p-3">{release.name}</td>
                  <td className="border-b border-border p-3">{release.status}</td>
                  <td className="border-b border-border p-3">{release.ubuntuTarget}</td>
                  <td className="border-b border-border p-3">{release.eolDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <p className="mt-8 text-sm text-muted-foreground">{resources.length} stacks remain in the public catalog.</p>
    </div>
  );
}
