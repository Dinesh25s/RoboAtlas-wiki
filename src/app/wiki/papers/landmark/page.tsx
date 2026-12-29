import Link from "next/link";
import { LandmarkPaperList } from "@/components/landmark-paper-list";
import { PageIntro } from "@/components/page-intro";
import { FEEDS_CHECKED, FEEDS_NOTE, landmarkPapers } from "@/lib/feeds";

export const metadata = { title: "Landmark papers" };

export default function LandmarkPapersPage() {
  return (
    <div className="shell py-8">
      <PageIntro kicker={`Landmark papers · checked ${FEEDS_CHECKED}`} title="Landmark robotics papers">
        These are foundational papers, kept apart from the daily recent-papers feed. Each record stores the title, authors, date, a one-line reason it matters, and related catalog stacks. Read the paper on arXiv.
      </PageIntro>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{FEEDS_NOTE}</p>
      <p className="mt-3 text-sm">
        <Link href="/wiki/papers" className="text-primary hover:underline">Recent papers feed</Link>
      </p>
      <div className="pb-6">
        <LandmarkPaperList papers={landmarkPapers} />
      </div>
    </div>
  );
}
