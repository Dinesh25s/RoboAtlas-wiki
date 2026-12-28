import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { ResourceCards } from "@/components/resource-cards";
import { coreStackSlugs, domains, resources, resourcesBySlugs } from "@/lib/catalog";
import { DOMAIN_DEPTH, DOMAIN_MIDDLEWARE } from "@/lib/trust";

export const metadata = { title: "Domains" };

export default function DomainsPage() {
  return (
    <div className="shell py-8">
      <PageIntro kicker="Physical domains" title="Robot types">
        Each domain covers physics, failure modes, books, catalog stacks, courses, and reported deployments. Shared libraries stay on the core stack.
      </PageIntro>
      <div className="mt-6 overflow-x-auto border border-border">
        <table className="data-table min-w-[760px]">
          <thead>
            <tr>
                <th>Domain</th>
                <th>Depth</th>
                <th>Middleware</th>
                <th>Stacks</th>
                <th>Failures</th>
                <th>Deployments</th>
            </tr>
          </thead>
          <tbody>
            {domains.map((domain) => (
              <tr key={domain.slug}>
                <td>
                  <Link href={`/domains/${domain.slug}`}>{domain.name}</Link>
                  <div className="mt-0.5 max-w-md text-xs text-muted-foreground">{domain.tagline}</div>
                </td>
                <td>{DOMAIN_DEPTH[domain.slug]}</td>
                <td>{DOMAIN_MIDDLEWARE[domain.slug]}</td>
                <td className="tabular-nums">{domain.nativeResourceSlugs.length}</td>
                <td className="tabular-nums">{domain.failureModes.length}</td>
                <td className="tabular-nums">{domain.deployments.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Cross-cutting core stack</h2>
          <Link href="/explore?group=core-stack" className="text-sm text-primary hover:underline">
            All {resources.filter((item) => item.domain_group === "core-stack").length} core stacks
          </Link>
        </div>
        <div className="mt-3">
          <ResourceCards resources={resourcesBySlugs(coreStackSlugs)} />
        </div>
      </section>
    </div>
  );
}
