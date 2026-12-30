import { notFound } from "next/navigation";
import { Bookshelf } from "@/components/bookshelf";
import { PageIntro } from "@/components/page-intro";
import { getBook, shelfBooks } from "@/lib/books";

export function generateStaticParams() {
  return shelfBooks.map((book) => ({ book: book.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ book: string }> }) {
  const { book } = await params;
  return { title: getBook(book)?.title || "Book" };
}

export default async function LibraryBookPage({ params }: { params: Promise<{ book: string }> }) {
  const { book: id } = await params;
  const book = getBook(id);
  if (!book) notFound();

  return (
    <div className="shell py-10">
      <PageIntro kicker="Library" title={book.title}>
        {book.authors.join(", ")} · {book.license}. Close the book to return to the shelf.
      </PageIntro>
      <Bookshelf books={shelfBooks} initialBookId={book.id} />
    </div>
  );
}
