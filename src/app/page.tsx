import Link from "next/link";
import { HomeSearch } from "@/components/home-search";
import { JsonLd } from "@/components/json-ld";
import { LifecycleStrip } from "@/components/lifecycle-strip";
import { domains, resources } from "@/lib/catalog";
import { orderedPaths, START_STEPS } from "@/lib/library";
import { absoluteUrl } from "@/lib/site";
import { DOMAIN_DEPTH, DOMAIN_MIDDLEWARE, MATRIX_SYNC } from "@/lib/trust";

const TOOLS = [
  { href: "/workbench?tool=compat", title: "ROS 2 / Ubuntu / Gazebo / Jetson matrix", detail: "Safe pairing, EOL flags, Dockerfile, and apt snippet." },
  { href: "/workbench?tool=urdf", title: "URDF / Xacro sanity check", detail: "Missing inertia, millimetre meshes, and broken joint trees. The file stays in the browser." },
  { href: "/workbench?tool=qos", title: "DDS / QoS generator", detail: "CycloneDDS, Fast DDS, and Zenoh presets for Wi-Fi, LiDAR, and fleets." },
  { href: "/workbench?tool=drive", title: "Drive, torque, and battery sizing", detail: "Slope, rolling resistance, gearbox efficiency, and 85% depth of discharge." },
];

export default function HomePage() {
  return (
    <div className="shell py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "SARISA Robotics",
          url: absoluteUrl("/"),
          description: "A robotics decision hub for verified stacks, hardware sizing, and browser-local engineering tools.",
        }}
      />

      <section className="pb-10 pt-6 text-center">
        <p className="text-sm text-muted-foreground">decision hub · matrix sync {MATRIX_SYNC}</p>
        <h1 className="mx-auto mt-3 max-w-3xl text-[2.4rem] leading-[1.1] md:text-[3.4rem]">
          pick a verified robotics stack, size the hardware, and move from sim to real.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
          SARISA Robotics keeps {resources.length} stacks, five robot domains, and local calculators in one place. Each stack shows license class, ROS support, last check, and the gotcha that wastes a bring-up day.
        </p>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          New to robot software? Learn Linux, Git, and Python, pair a supported ROS 2 release, practise in a simulator, then reproduce one documented demo.
        </p>
        <div className="mx-auto mt-2 max-w-xl">
          <HomeSearch />
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/start" className="inline-flex h-10 items-center rounded-full border border-[#1b49ed] bg-[linear-gradient(180deg,#a9d2ff_0%,#4a9bff_55%,#1b49ed_100%)] px-5 text-sm font-medium text-white shadow-[0_8px_20px_rgba(0,0,0,0.12)]">start here</Link>
          <Link href="/workbench?tool=compat" className="inline-flex h-10 items-center rounded-full border border-black/20 bg-[linear-gradient(180deg,#ffffff_0%,#eef0f2_100%)] px-5 text-sm font-medium text-[#111111] shadow-[0_4px_12px_rgba(0,0,0,0.08)] dark:border-white/20 dark:bg-card dark:text-foreground dark:bg-none">check stack compatibility</Link>
          <Link href="/workbench" className="inline-flex h-10 items-center rounded-full border border-black/20 bg-[linear-gradient(180deg,#ffffff_0%,#eef0f2_100%)] px-5 text-sm font-medium text-[#111111] shadow-[0_4px_12px_rgba(0,0,0,0.08)] dark:border-white/20 dark:bg-card dark:text-foreground dark:bg-none">open workbench</Link>
        </div>
        <dl className="mx-auto mt-8 grid max-w-3xl gap-3 text-left font-mono text-xs sm:grid-cols-3">
          <div className="float-card px-4 py-3">
            <dt className="text-muted-foreground">Verified stacks</dt>
            <dd className="mt-1 text-sm tabular-nums">{resources.length} · L1 doc-checked</dd>
          </div>
          <div className="float-card px-4 py-3">
            <dt className="text-muted-foreground">Browser-local tools</dt>
            <dd className="mt-1 text-sm tabular-nums">13 · files never leave your browser</dd>
          </div>
          <div className="float-card px-4 py-3">
            <dt className="text-muted-foreground">Last matrix sync</dt>
            <dd className="mt-1 text-sm tabular-nums">{MATRIX_SYNC}</dd>
          </div>
        </dl>
      </section>

      <section className="mt-4">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Start path</h2>
          <Link href="/start" className="text-sm text-primary hover:underline">Full start page</Link>
        </div>
        <ol className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {START_STEPS.map((step) => (
            <li key={step.n}>
              <Link href={step.href} className="float-card block h-full p-4 hover:-translate-y-0.5">
                <p className="font-mono text-[11px] text-muted-foreground">{step.n}</p>
                <h3 className="mt-1 text-sm font-medium">{step.title}</h3>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">{step.detail}</p>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Browse the library</h2>
          <Link href="/library" className="text-sm text-primary hover:underline">All topics</Link>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Link href="/library#foundations" className="float-card p-5 hover:-translate-y-0.5">
            <h3 className="text-base">Foundations</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Linux, Git, Python, C++, Docker, and the ROS 2 install docs.</p>
          </Link>
          <Link href="/library#courses" className="float-card p-5 hover:-translate-y-0.5">
            <h3 className="text-base">Courses</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Robot Academy, university courses, and the domain lecture pages.</p>
          </Link>
          <Link href="/library#docs" className="float-card p-5 hover:-translate-y-0.5">
            <h3 className="text-base">Official docs</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">ROS 2, Nav2, MoveIt 2, Gazebo, PX4, and the frame standards.</p>
          </Link>
          <Link href="/collections/beginner-robotics-engineering-starter-kit" className="float-card p-5 hover:-translate-y-0.5">
            <h3 className="text-base">Beginner kit</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">One documented set for a first ROS 2 and simulator demo.</p>
          </Link>
        </div>
      </section>

      <LifecycleStrip />

      <section className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Domain atlas</h2>
          <Link href="/domains" className="text-sm text-primary hover:underline">All domains</Link>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {domains.map((domain) => (
            <Link key={domain.slug} href={`/domains/${domain.slug}`} className="float-card p-5 hover:-translate-y-0.5">
              <p className="font-mono text-[11px] text-muted-foreground">{domain.code} · {DOMAIN_DEPTH[domain.slug]}</p>
              <h3 className="mt-1 text-base">{domain.shortLabel}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{domain.tagline}</p>
              <p className="mt-3 font-mono text-xs text-primary">{DOMAIN_MIDDLEWARE[domain.slug]}</p>
              <p className="mt-2 text-xs text-muted-foreground">{domain.nativeResourceSlugs.length} native stacks · {domain.failureModes[0]?.title}</p>
            </Link>
          ))}
          <Link href="/domains" className="float-card p-5 hover:-translate-y-0.5">
            <p className="font-mono text-[11px] text-muted-foreground">Cross-cutting</p>
            <h3 className="mt-1 text-base">Core Stack</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Shared middleware, simulation, and perception packages used across robot types.</p>
            <p className="mt-3 font-mono text-xs text-primary">ROS 2 · DDS · simulators</p>
          </Link>
        </div>
      </section>

      <section className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Browser-local workbench</h2>
          <span className="rounded-full border border-black/20 px-3 py-1 font-mono text-[11px]">100% Local · No Login · Zero Upload</span>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {TOOLS.map((tool) => (
            <Link key={tool.href} href={tool.href} className="float-card p-5 hover:-translate-y-0.5">
              <h3 className="text-base">{tool.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{tool.detail}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12 pb-6">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Learning paths</h2>
          <Link href="/learn" className="text-sm text-primary hover:underline">All paths</Link>
        </div>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="data-table">
            <thead>
              <tr>
                <th>Path</th>
                <th>Level</th>
                <th>Hours</th>
              </tr>
            </thead>
            <tbody>
              {orderedPaths().map((path) => (
                <tr key={path.slug}>
                  <td><Link href={`/learn/${path.slug}`}>{path.title}</Link></td>
                  <td>{path.difficulty_level}</td>
                  <td className="font-mono tabular-nums">{path.estimated_hours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
