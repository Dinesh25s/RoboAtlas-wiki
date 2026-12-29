import Link from "next/link";
import { LandmarkPaperList } from "@/components/landmark-paper-list";
import { PageIntro } from "@/components/page-intro";
import { FEEDS_CHECKED, FEEDS_NOTE, landmarkPapers, wikiPapers } from "@/lib/feeds";

export const metadata = { title: "Research papers" };

export default function WikiPapersPage() {
  return (
    <div className="shell py-8">
      <PageIntro kicker={`arXiv cs.RO · checked ${FEEDS_CHECKED}`} title="Robotics papers">
        Landmark papers sit in their own list. Recent papers follow as the daily feed. The wiki stores the title, authors, date, and link. Read the paper on arXiv.
      </PageIntro>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{FEEDS_NOTE}</p>
      <section className="mt-8">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg">Landmark papers</h2>
          <Link href="/wiki/papers/landmark" className="text-sm text-primary hover:underline">Landmark papers view</Link>
        </div>
        <LandmarkPaperList papers={landmarkPapers} />
      </section>
      <section className="mt-8 pb-6">
        <h2 className="text-lg">Recent papers</h2>
        <p className="mt-2 text-sm text-muted-foreground">Daily arXiv cs.RO titles. These records are separate from the landmark list.</p>
        {wikiPapers.length === 0 ? (
          <p className="mt-3 border border-border px-4 py-6 text-sm text-muted-foreground">No paper records are loaded.</p>
        ) : (
          <ul className="mt-4 grid gap-3">
            {wikiPapers.map((paper) => (
              <li key={paper.id} className="float-card p-4">
                <a href={paper.url} className="text-base font-medium text-primary hover:underline" rel="noreferrer">{paper.title}</a>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{paper.published} · {paper.authors.join(", ")}</p>
                <p className="mt-1 font-mono text-[11px] text-muted-foreground">{paper.id}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
