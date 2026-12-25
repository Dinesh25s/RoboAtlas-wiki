import Link from "next/link";
import { HomeSearch } from "@/components/home-search";
import { JsonLd } from "@/components/json-ld";
import { LifecycleStrip } from "@/components/lifecycle-strip";
import { domains, learningPaths, resources } from "@/lib/catalog";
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

      <section className="border-b border-border pb-8">
        <p className="font-mono text-xs text-muted-foreground">Decision hub · matrix sync {MATRIX_SYNC}</p>
        <h1 className="mt-2 max-w-3xl text-[1.85rem] leading-tight">
          Pick a verified robotics stack, size the hardware, and move from sim to real without version hell.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          SARISA Robotics keeps {resources.length} stacks, five robot domains, and local calculators in one place. Each stack shows license class, ROS support, last check, and the gotcha that wastes a bring-up day.
        </p>
        <HomeSearch />
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/learn" className="border border-border px-3 py-1.5 text-sm hover:border-primary">Start Learning</Link>
          <Link href="/workbench?tool=compat" className="border border-border px-3 py-1.5 text-sm hover:border-primary">Check Stack Compatibility</Link>
          <Link href="/workbench" className="border border-border px-3 py-1.5 text-sm hover:border-primary">Open Workbench</Link>
        </div>
        <dl className="mt-6 grid gap-3 font-mono text-xs sm:grid-cols-3">
          <div className="border border-border px-3 py-2">
            <dt className="text-muted-foreground">Verified stacks</dt>
            <dd className="mt-1 text-sm tabular-nums">{resources.length} · L1 doc-checked</dd>
          </div>
          <div className="border border-border px-3 py-2">
            <dt className="text-muted-foreground">Browser-local tools</dt>
            <dd className="mt-1 text-sm tabular-nums">13 · files never leave your browser</dd>
          </div>
          <div className="border border-border px-3 py-2">
            <dt className="text-muted-foreground">Last matrix sync</dt>
            <dd className="mt-1 text-sm tabular-nums">{MATRIX_SYNC}</dd>
          </div>
        </dl>
      </section>

      <LifecycleStrip />

      <section className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Domain atlas</h2>
          <Link href="/domains" className="text-sm text-primary hover:underline">All domains</Link>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {domains.map((domain) => (
            <Link key={domain.slug} href={`/domains/${domain.slug}`} className="border border-border bg-card p-4 hover:border-primary">
              <p className="font-mono text-[11px] text-muted-foreground">{domain.code} · {DOMAIN_DEPTH[domain.slug]}</p>
              <h3 className="mt-1 text-base">{domain.shortLabel}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{domain.tagline}</p>
              <p className="mt-3 font-mono text-xs text-primary">{DOMAIN_MIDDLEWARE[domain.slug]}</p>
              <p className="mt-2 text-xs text-muted-foreground">{domain.nativeResourceSlugs.length} native stacks · {domain.failureModes[0]?.title}</p>
            </Link>
          ))}
          <Link href="/domains" className="border border-border bg-card p-4 hover:border-primary">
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
          <span className="border border-border px-2 py-0.5 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">100% Local · No Login · Zero Upload</span>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {TOOLS.map((tool) => (
            <Link key={tool.href} href={tool.href} className="border border-border bg-card p-4 hover:border-primary">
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
              {learningPaths.map((path) => (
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
