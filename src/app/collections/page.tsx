import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { collections } from "@/lib/catalog";

export const metadata = { title: "Collections" };

export default function CollectionsPage() {
  return (
    <div className="shell py-8">
      <PageIntro kicker="Curated sets" title="Collections">
        Named sets of catalog stacks for a specific job.
      </PageIntro>
      <div className="mt-6 overflow-x-auto border border-border">
        <table className="data-table">
          <thead>
            <tr>
              <th>Collection</th>
              <th>Summary</th>
            </tr>
          </thead>
          <tbody>
            {collections.map((item) => (
              <tr key={item.slug}>
                <td><Link href={`/collections/${item.slug}`}>{item.title}</Link></td>
                <td>{item.subtitle}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
