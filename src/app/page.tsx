import Link from "next/link";
import { HomeSearch } from "@/components/home-search";
import { JsonLd } from "@/components/json-ld";
import { LifecycleStrip } from "@/components/lifecycle-strip";
import { domains, resources } from "@/lib/catalog";
import { wikiPapers, wikiRepositories } from "@/lib/feeds";
import { orderedPaths, START_STEPS } from "@/lib/library";
import { absoluteUrl, SITE_NAME, SITE_TAGLINE } from "@/lib/site";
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
          name: SITE_NAME,
          url: absoluteUrl("/"),
          description: "An open wiki for robotics stacks, domains, papers, and browser-local engineering tools.",
        }}
      />

      <section className="pb-10 pt-6 text-center">
        <p className="text-sm text-muted-foreground">{SITE_TAGLINE} · matrix sync {MATRIX_SYNC}</p>
        <h1 className="mx-auto mt-3 max-w-3xl text-[2.4rem] leading-[1.1] md:text-[3.4rem]">
          the open wiki for robotics.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
          {SITE_NAME} keeps {resources.length} stacks, five robot domains, {wikiPapers.length} recent papers, and {wikiRepositories.length} GitHub records in one place. Each stack shows license class, ROS support, last check, and the gotcha that wastes a bring-up day.
        </p>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          New to robot software? Learn Linux, Git, and Python, pair a supported ROS 2 release, practise in a simulator, then reproduce one documented demo.
        </p>
        <div className="mx-auto mt-2 max-w-xl">
          <HomeSearch />
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/wiki" className="inline-flex h-10 items-center rounded-full border border-[#1b49ed] bg-[linear-gradient(180deg,#a9d2ff_0%,#4a9bff_55%,#1b49ed_100%)] px-5 text-sm font-medium text-white shadow-[0_8px_20px_rgba(0,0,0,0.12)]">open the wiki</Link>
          <Link href="/start" className="inline-flex h-10 items-center rounded-full border border-black/20 bg-[linear-gradient(180deg,#ffffff_0%,#eef0f2_100%)] px-5 text-sm font-medium text-[#111111] shadow-[0_4px_12px_rgba(0,0,0,0.08)] dark:border-white/20 dark:bg-card dark:text-foreground dark:bg-none">start here</Link>
          <Link href="/workbench" className="inline-flex h-10 items-center rounded-full border border-black/20 bg-[linear-gradient(180deg,#ffffff_0%,#eef0f2_100%)] px-5 text-sm font-medium text-[#111111] shadow-[0_4px_12px_rgba(0,0,0,0.08)] dark:border-white/20 dark:bg-card dark:text-foreground dark:bg-none">open workbench</Link>
        </div>
        <dl className="mx-auto mt-8 grid max-w-3xl gap-3 text-left font-mono text-xs sm:grid-cols-3">
          <div className="float-card px-4 py-3">
            <dt className="text-muted-foreground">Verified stacks</dt>
            <dd className="mt-1 text-sm tabular-nums">{resources.length} · L1 doc-checked</dd>
          </div>
          <div className="float-card px-4 py-3">
            <dt className="text-muted-foreground">Wiki records</dt>
            <dd className="mt-1 text-sm tabular-nums">{wikiPapers.length} papers · {wikiRepositories.length} repos</dd>
          </div>
          <div className="float-card px-4 py-3">
            <dt className="text-muted-foreground">Last matrix sync</dt>
            <dd className="mt-1 text-sm tabular-nums">{MATRIX_SYNC}</dd>
          </div>
        </dl>
      </section>

      <section className="mt-4">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Wiki index</h2>
          <Link href="/wiki" className="text-sm text-primary hover:underline">Full wiki</Link>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Link href="/domains" className="float-card p-5 hover:-translate-y-0.5">
            <h3 className="text-base">Domains</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Ground, air, water, space, and humanoids.</p>
          </Link>
          <Link href="/wiki/projects" className="float-card p-5 hover:-translate-y-0.5">
            <h3 className="text-base">Projects</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Catalog GitHub records with license and activity.</p>
          </Link>
          <Link href="/wiki/papers" className="float-card p-5 hover:-translate-y-0.5">
            <h3 className="text-base">Research</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Recent arXiv cs.RO titles, authors, and dates.</p>
          </Link>
          <Link href="/library" className="float-card p-5 hover:-translate-y-0.5">
            <h3 className="text-base">Library</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Courses, official docs, simulators, and books.</p>
          </Link>
        </div>
      </section>

      <section className="mt-12">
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
