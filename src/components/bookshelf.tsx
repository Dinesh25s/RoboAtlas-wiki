"use client";

import { useMemo, useState } from "react";
import { BookReader } from "@/components/book-reader";
import { BOOK_SHELVES, LEVEL_LABELS, type ShelfBook } from "@/lib/books";

export function Bookshelf({
  books,
  initialBookId,
}: {
  books: ShelfBook[];
  initialBookId?: string;
}) {
  const [query, setQuery] = useState("");
  const [shelf, setShelf] = useState<string>("all");
  const [openId, setOpenId] = useState<string | null>(initialBookId || null);
  const [hoverId, setHoverId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((book) => {
      if (shelf !== "all" && book.shelf !== shelf) return false;
      if (!q) return true;
      return `${book.title} ${book.authors.join(" ")} ${book.topics.join(" ")} ${book.license}`.toLowerCase().includes(q);
    });
  }, [books, query, shelf]);

  const rows = useMemo(() => {
    const source = shelf === "all"
      ? BOOK_SHELVES.flatMap((item) => filtered.filter((book) => book.shelf === item.id))
      : filtered;
    const size = 12;
    const next: ShelfBook[][] = [];
    for (let index = 0; index < source.length; index += size) next.push(source.slice(index, index + size));
    return next;
  }, [filtered, shelf]);

  const openBook = books.find((book) => book.id === openId) || null;

  function open(id: string) {
    setOpenId(id);
    window.history.replaceState(null, "", `/library/${id}`);
  }

  function close() {
    setOpenId(null);
    window.history.replaceState(null, "", "/library");
  }

  return (
    <div>
      <div className="sticky top-[60px] z-20 border-b border-border bg-background/92 py-3 backdrop-blur-md">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Library shelves">
            <button type="button" onClick={() => setShelf("all")} className={`rounded-full border px-3 py-1.5 text-sm ${shelf === "all" ? "border-foreground bg-muted font-medium" : "border-border bg-card"}`}>
              All {books.length}
            </button>
            {BOOK_SHELVES.map((item) => {
              const count = books.filter((book) => book.shelf === item.id).length;
              return (
                <button key={item.id} type="button" onClick={() => setShelf(item.id)} className={`rounded-full border px-3 py-1.5 text-sm ${shelf === item.id ? "border-foreground bg-muted font-medium" : "border-border bg-card"}`}>
                  {item.label} {count}
                </button>
              );
            })}
          </div>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search books"
            aria-label="Search books"
            className="h-10 w-full rounded-full border border-border bg-card px-4 text-sm lg:max-w-xs"
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="float-card mt-6 px-4 py-8 text-sm text-muted-foreground">No books match that search.</p>
      ) : (
        rows.map((row, rowIndex) => (
          <section key={`shelf-${rowIndex}`} className="mt-8">
            <div className="overflow-x-auto pb-1">
              <div className="flex min-h-[250px] items-end gap-1.5 px-2">
                {row.map((book) => (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => open(book.id)}
                    onMouseEnter={() => setHoverId(book.id)}
                    onMouseLeave={() => setHoverId(null)}
                    onFocus={() => setHoverId(book.id)}
                    onBlur={() => setHoverId(null)}
                    className="relative flex w-[72px] shrink-0 items-end justify-center rounded-t-[3px] shadow-md transition-transform duration-150 hover:-translate-y-2.5 focus-visible:-translate-y-2.5 sm:w-[84px]"
                    style={{ height: book.spine.height + 18, background: book.spine.bg, color: book.spine.fg }}
                    aria-label={`Open ${book.title} by ${book.authors.join(", ")}`}
                  >
                    <span className="absolute inset-y-2 left-1 w-px opacity-40" style={{ background: book.spine.accent }} />
                    <span className="book-spine px-1 text-[12px] font-medium leading-tight">{book.title}</span>
                    {hoverId === book.id ? (
                      <span className="absolute -top-16 left-1/2 z-10 w-48 -translate-x-1/2 rounded-lg border border-border bg-card px-3 py-2 text-left text-xs text-foreground shadow-[var(--float-sm)]">
                        <span className="block font-medium">{book.title}</span>
                        <span className="mt-1 block text-muted-foreground">{book.authors[0]} · {LEVEL_LABELS[book.level]}</span>
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
              <div className="shelf-board" />
            </div>
          </section>
        ))
      )}

      {openBook ? <BookReader book={openBook} onClose={close} /> : null}
    </div>
  );
}
