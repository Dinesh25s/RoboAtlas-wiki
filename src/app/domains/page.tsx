import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { ResourceTable } from "@/components/resource-table";
import { coreStackSlugs, domains, resourcesBySlugs } from "@/lib/catalog";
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
        <h2 className="text-lg">Cross-cutting core stack</h2>
        <div className="mt-3">
          <ResourceTable resources={resourcesBySlugs(coreStackSlugs)} />
        </div>
      </section>
    </div>
  );
}
