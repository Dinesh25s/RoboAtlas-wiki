import { PageIntro } from "@/components/page-intro";
import { FEEDS_CHECKED, FEEDS_NOTE, landmarkPapers, wikiPapers } from "@/lib/feeds";

export const metadata = { title: "Research papers" };

function PaperList({ papers }: { papers: typeof wikiPapers }) {
  return (
    <ul className="mt-4 grid gap-3">
      {papers.map((paper) => (
        <li key={paper.id} className="float-card p-4">
          <a href={paper.url} className="text-base font-medium text-primary hover:underline" rel="noreferrer">{paper.title}</a>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{paper.published} · {paper.authors.join(", ")}</p>
          <p className="mt-1 font-mono text-[11px] text-muted-foreground">{paper.id}</p>
        </li>
      ))}
    </ul>
  );
}

export default function WikiPapersPage() {
  return (
    <div className="shell py-8">
      <PageIntro kicker={`arXiv cs.RO · checked ${FEEDS_CHECKED}`} title="Robotics papers">
        Landmark papers come first. Recent papers follow. The wiki stores the title, authors, date, and link. Read the paper on arXiv.
      </PageIntro>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{FEEDS_NOTE}</p>
      <section className="mt-8">
        <h2 className="text-lg">Landmark papers</h2>
        {landmarkPapers.length === 0 ? (
          <p className="mt-3 border border-border px-4 py-6 text-sm text-muted-foreground">No landmark papers are recorded yet.</p>
        ) : (
          <PaperList papers={landmarkPapers} />
        )}
      </section>
      <section className="mt-8 pb-6">
        <h2 className="text-lg">Recent papers</h2>
        {wikiPapers.length === 0 ? (
          <p className="mt-3 border border-border px-4 py-6 text-sm text-muted-foreground">No paper records are loaded.</p>
        ) : (
          <PaperList papers={wikiPapers} />
        )}
      </section>
    </div>
  );
}
