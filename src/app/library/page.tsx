import { Suspense } from "react";
import { Bookshelf } from "@/components/bookshelf";
import { LibraryBrowser } from "@/components/library-browser";
import { PageIntro } from "@/components/page-intro";
import { BOOKS_CHECKED, BOOKS_NOTE, shelfBooks } from "@/lib/books";
import { LIBRARY_CHECKED, libraryItems } from "@/lib/library";

export const metadata = { title: "Library" };

export default function LibraryPage() {
  const items = libraryItems();

  return (
    <div className="shell py-10">
      <PageIntro kicker={`Library · checked ${BOOKS_CHECKED}`} title="Free robotics books, on a real shelf">
        Every spine is a free legal edition: an author preprint, an open-access text, or official companion material. Select a book to open it, then flip the pages. {BOOKS_NOTE}
      </PageIntro>
      <Bookshelf books={shelfBooks} />
      <section className="mt-14 pb-8">
        <h2 className="text-2xl">Courses, docs, and starter projects</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
          The older library records stay here: Linux, math refreshers, university courses, official docs, and starter projects. Checked {LIBRARY_CHECKED}.
        </p>
        <Suspense fallback={<p className="mt-6 text-sm text-muted-foreground">Loading the library…</p>}>
          <LibraryBrowser items={items} />
        </Suspense>
      </section>
    </div>
  );
}
