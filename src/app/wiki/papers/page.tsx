import { PageIntro } from "@/components/page-intro";
import { FEEDS_CHECKED, FEEDS_NOTE, wikiPapers } from "@/lib/feeds";

export const metadata = { title: "Research papers" };

export default function WikiPapersPage() {
  return (
    <div className="shell py-8">
      <PageIntro kicker={`arXiv cs.RO · checked ${FEEDS_CHECKED}`} title="Recent robotics papers">
        These records come from the public arXiv API. The wiki stores the title, authors, date, and link. Read the paper on arXiv.
      </PageIntro>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{FEEDS_NOTE}</p>
      {wikiPapers.length === 0 ? (
        <p className="mt-6 border border-border px-4 py-8 text-sm text-muted-foreground">No paper records are loaded. Run the ingest script to refresh the public feed.</p>
      ) : (
        <div className="mt-6 overflow-x-auto border border-border">
          <table className="data-table min-w-[720px]">
            <thead>
              <tr>
                <th>Paper</th>
                <th>Authors</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {wikiPapers.map((paper) => (
                <tr key={paper.id}>
                  <td>
                    <a href={paper.url} className="font-medium hover:underline" rel="noreferrer">{paper.title}</a>
                    <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">{paper.id}</div>
                  </td>
                  <td className="text-muted-foreground">{paper.authors.join(", ")}</td>
                  <td className="whitespace-nowrap font-mono text-xs">{paper.published}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
