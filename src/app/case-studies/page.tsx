import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { caseGroup, caseStudies } from "@/lib/catalog";

export const metadata = { title: "Case studies" };

export default function CaseStudiesPage() {
  return (
    <div className="shell py-8">
      <PageIntro kicker="Field cases" title="Case studies">
        Each case records the symptom, the root cause, and the checks to run before the next flight, drive, or dive.
      </PageIntro>
      <div className="mt-6 overflow-x-auto border border-border">
        <table className="data-table min-w-[760px]">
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
    </div>
  );
}
