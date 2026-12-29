import Link from "next/link";
import { getResource } from "@/lib/catalog";
import type { LandmarkPaper } from "@/lib/feeds";

const DOMAIN_LABELS: Record<string, string> = {
  ground: "Ground",
  air: "Air",
  water: "Water",
  space: "Space",
  humanoids: "Humanoids",
  "core-stack": "Core stack",
};

export function LandmarkPaperList({ papers }: { papers: LandmarkPaper[] }) {
  if (papers.length === 0) {
    return <p className="mt-3 border border-border px-4 py-6 text-sm text-muted-foreground">No landmark papers are recorded yet.</p>;
  }

  return (
    <ul className="mt-4 grid gap-3">
      {papers.map((paper) => (
        <li key={paper.id} className="float-card p-4">
          <a href={paper.url} className="text-base font-medium text-primary hover:underline" rel="noreferrer">{paper.title}</a>
          {paper.why ? <p className="mt-2 text-sm leading-6">{paper.why}</p> : null}
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{paper.published} · {paper.authors.join(", ")}</p>
          <p className="mt-1 font-mono text-[11px] text-muted-foreground">
            {paper.id}
            {paper.domain ? ` · ${DOMAIN_LABELS[paper.domain] || paper.domain}` : ""}
            {paper.tags?.length ? ` · ${paper.tags.join(", ")}` : ""}
          </p>
          {paper.stackIds?.length ? (
            <p className="mt-2 text-sm leading-6">
              Related stacks:{" "}
              {paper.stackIds.map((stackId, index) => {
                const resource = getResource(stackId);
                return (
                  <span key={stackId}>
                    {index > 0 ? ", " : ""}
                    {resource ? (
                      <Link href={`/resources/${resource.slug}`} className="text-primary hover:underline">{resource.title}</Link>
                    ) : (
                      stackId
                    )}
                  </span>
                );
              })}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
