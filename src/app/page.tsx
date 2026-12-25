import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { ResourceTable } from "@/components/resource-table";
import {
  USE_LABELS,
  caseGroup,
  caseStudies,
  domains,
  learningPaths,
  licenseCounts,
  resources,
  resourcesBySlugs,
  rosReleases,
} from "@/lib/catalog";

export default function HomePage() {
  const counts = licenseCounts();
  const featured = resourcesBySlugs(["nav2", "px4-autopilot", "ros2", "mujoco", "moveit-2", "ardupilot"]);
  const featuredFallback = featured.length ? featured : resources.slice(0, 6);

  return (
    <div className="shell py-8">
      <PageIntro kicker="Robotics catalog · checked 25 Dec 2026" title="SARISA Robotics">
        A reference catalog for people putting software on Ground, Air, Water, Space, and Humanoid robots. Start with the robot type, read the failure modes, then check license, ROS support, and the numbers before hardware moves.
      </PageIntro>

      <section className="mt-8">
        <h2 className="text-lg">How to use this catalog</h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-6">
          <li>Choose the robot type. Each domain lists frame convention, control rates, and what sits outside ROS.</li>
          <li>Read the failure modes for that robot before installing a stack.</li>
          <li>Open the matching stacks and check license class, ended ROS releases, and upstream activity.</li>
          <li>Run the workbench or 3D bay. Invalid inputs show an error and hide the result.</li>
        </ol>
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Robot types</h2>
          <Link href="/domains" className="text-sm text-primary hover:underline">All domains</Link>
        </div>
        <p className="mt-2 text-xs text-muted-foreground md:hidden">Swipe the table sideways for frame, control rates, and the first failure.</p>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table min-w-[760px]">
            <thead>
              <tr>
                <th>Type</th>
                <th>Vehicles</th>
                <th>Frame</th>
                <th>Control</th>
                <th>Stacks</th>
                <th>First failure to read</th>
              </tr>
            </thead>
            <tbody>
              {domains.map((domain) => (
                <tr key={domain.slug}>
                  <td>
                    <Link href={`/domains/${domain.slug}`}>{domain.shortLabel}</Link>
                    <div className="text-xs text-muted-foreground">{domain.name}</div>
                  </td>
                  <td className="whitespace-nowrap">{domain.code}</td>
                  <td>{domain.frameConvention}</td>
                  <td>{domain.controlRates}</td>
                  <td className="tabular-nums">{domain.nativeResourceSlugs.length}</td>
                  <td>{domain.failureModes[0]?.title || "Not recorded"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="text-lg">Catalog status</h2>
          <div className="mt-3 overflow-x-auto border border-border">
            <table className="data-table">
              <tbody>
                <tr>
                  <th>Stacks</th>
                  <td className="tabular-nums">{resources.length}</td>
                </tr>
                {Object.entries(counts).map(([key, value]) => (
                  <tr key={key}>
                    <th className="font-medium text-foreground">{USE_LABELS[key] || key.replaceAll("_", " ")}</th>
                    <td className="tabular-nums">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            License class is recorded per stack. Human verification dates are empty, so a catalog check is an upstream metadata check.
          </p>
        </div>
        <div>
          <h2 className="text-lg">ROS 2 releases</h2>
          <div className="mt-3 overflow-x-auto border border-border">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Release</th>
                  <th>Status</th>
                  <th>Support ends</th>
                </tr>
              </thead>
              <tbody>
                {rosReleases.map((release) => (
                  <tr key={release.id}>
                    <td>{release.name}</td>
                    <td>{release.status}</td>
                    <td>{release.eolDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Common stacks</h2>
          <Link href="/explore" className="text-sm text-primary hover:underline">Open the catalog</Link>
        </div>
        <div className="mt-3">
          <ResourceTable resources={featuredFallback} />
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Failure cases</h2>
          <Link href="/case-studies" className="text-sm text-primary hover:underline">All case studies</Link>
        </div>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table min-w-[720px]">
            <thead>
              <tr>
                <th>Case</th>
                <th>Robot</th>
                <th>Symptom</th>
              </tr>
            </thead>
            <tbody>
              {caseStudies.map((item) => (
                <tr key={item.slug}>
                  <td>
                    <Link href={`/case-studies/${item.slug}`}>{item.title}</Link>
                    <div className="text-xs text-muted-foreground">{item.code}</div>
                  </td>
                  <td className="capitalize">{caseGroup(item.domain)}</td>
                  <td>{item.symptom}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg">Tools</h2>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tool</th>
                <th>Use</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><Link href="/labs/ground">3D bays</Link></td>
                <td>Ground cart, quadrotor, ROV, space rover, and humanoid. Orbit the model and change the numbers for that robot.</td>
              </tr>
              <tr>
                <td><Link href="/workbench">Workbench</Link></td>
                <td>Pose, inertia, bandwidth, differential drive, UAV thrust, Nav2 costmap, TF tree, card YAML, and stack lookup.</td>
              </tr>
              <tr>
                <td><Link href="/compare">Compare</Link></td>
                <td>Line up license, ROS support, and upstream activity for up to four stacks.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10 pb-6">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Learning tracks</h2>
          <Link href="/learn" className="text-sm text-primary hover:underline">All tracks</Link>
        </div>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table">
            <thead>
              <tr>
                <th>Track</th>
                <th>Level</th>
                <th>Hours</th>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
