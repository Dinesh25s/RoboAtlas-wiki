import Link from "next/link";
import { caseStudies } from "@/lib/catalog";

export const metadata = { title: "Case studies" };

export default function CaseStudiesPage() {
  return (
    <div className="shell py-10">
      <h1 className="text-4xl sm:text-5xl">Field case studies</h1>
      <div className="mt-8 grid gap-4">
        {caseStudies.map((item) => (
          <Link key={item.slug} href={`/case-studies/${item.slug}`} className="panel p-6">
            <p className="font-mono text-xs text-brass">{item.code}</p>
            <h2 className="mt-2 text-2xl">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.symptom}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
