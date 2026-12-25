import Link from "next/link";
import { caseStudies } from "@/lib/catalog";

export const metadata = { title: "Case studies" };

export default function CaseStudiesPage() {
  return (
    <div className="shell py-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal">Incident files</p>
      <h1 className="mt-2 text-4xl sm:text-6xl">The failure, written down before the next flight.</h1>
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
