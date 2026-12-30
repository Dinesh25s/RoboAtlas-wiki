"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { bookReadUrl, bookRecipes, bookStacks, LEVEL_LABELS, type ShelfBook } from "@/lib/books";

const PAGE_TITLES = ["Cover", "About", "What you will learn", "Who it is for", "License", "Related work", "Read free"];

export function BookReader({
  book,
  onClose,
}: {
  book: ShelfBook;
  onClose: () => void;
}) {
  const [phase, setPhase] = useState<"enter" | "open" | "read">("enter");
  const [spread, setSpread] = useState(0);
  const [flipping, setFlipping] = useState<"next" | "prev" | null>(null);
  const [reduced, setReduced] = useState(false);
  const [mobile, setMobile] = useState(false);
  const touchX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const stacks = useMemo(() => bookStacks(book), [book]);
  const recipes = useMemo(() => bookRecipes(book), [book]);
  const step = mobile ? 1 : 2;
  const lastSpread = mobile ? PAGE_TITLES.length - 1 : Math.ceil(PAGE_TITLES.length / 2) - 1;
  const leftIndex = mobile ? spread : spread * 2;
  const rightIndex = Math.min(leftIndex + 1, PAGE_TITLES.length - 1);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const width = window.matchMedia("(max-width: 760px)");
    const sync = () => {
      setReduced(motion.matches);
      setMobile(width.matches);
    };
    sync();
    motion.addEventListener("change", sync);
    width.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      width.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    closeRef.current?.focus();
    setSpread(0);
    if (reduced) {
      setPhase("read");
      return;
    }
    setPhase("enter");
    const openTimer = window.setTimeout(() => setPhase("open"), 280);
    const readTimer = window.setTimeout(() => setPhase("read"), 900);
    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(readTimer);
    };
  }, [reduced, book.id]);

  function go(delta: number) {
    if (flipping || phase !== "read") return;
    const next = spread + delta;
    if (next < 0 || next > lastSpread) return;
    if (reduced) {
      setSpread(next);
      return;
    }
    setFlipping(delta > 0 ? "next" : "prev");
    window.setTimeout(() => {
      setSpread(next);
      setFlipping(null);
    }, 560);
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const label = mobile
    ? `${PAGE_TITLES[leftIndex]} · ${leftIndex + 1} / ${PAGE_TITLES.length}`
    : `${PAGE_TITLES[leftIndex]}${rightIndex !== leftIndex ? ` · ${PAGE_TITLES[rightIndex]}` : ""} · spread ${spread + 1} / ${lastSpread + 1}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3" role="dialog" aria-modal="true" aria-labelledby="book-reader-title">
      <div className="book-stage w-full max-w-4xl">
        <div className={`book-3d relative mx-auto transition-transform duration-500 ${phase === "enter" ? "translate-y-10 scale-90" : "translate-y-0 scale-100"}`}>
          {phase !== "read" && !reduced ? (
            <div
              className="mx-auto h-[420px] w-[280px] rounded-sm shadow-2xl transition-transform duration-500"
              style={{
                background: book.spine.bg,
                color: book.spine.fg,
                transform: phase === "open" ? "rotateY(-158deg)" : phase === "enter" ? "rotateY(-78deg)" : "rotateY(0deg)",
                transformOrigin: "left center",
              }}
            >
              <div className="flex h-full flex-col justify-between p-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em]" style={{ color: book.spine.accent }}>{book.shelf}</p>
                <div>
                  <h2 id="book-reader-title" className="font-heading text-3xl leading-tight">{book.title}</h2>
                  <p className="mt-3 text-sm opacity-80">{book.authors.join(", ")}</p>
                </div>
                <p className="text-xs opacity-70">{book.license}</p>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-border bg-[#f7f1e4] text-[#1b1d22] shadow-[var(--float)]">
              <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5c584e]">{label}</p>
                <button ref={closeRef} type="button" onClick={onClose} className="rounded-full border border-black/15 px-3 py-1 text-sm">
                  Close
                </button>
              </div>
              <div
                className="relative grid min-h-[420px] md:grid-cols-2"
                onTouchStart={(event) => {
                  touchX.current = event.changedTouches[0]?.clientX ?? null;
                }}
                onTouchEnd={(event) => {
                  if (touchX.current == null) return;
                  const dx = (event.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
                  if (dx < -40) go(1);
                  if (dx > 40) go(-1);
                  touchX.current = null;
                }}
              >
                <article className="relative border-black/10 p-6 md:border-r">
                  <PageBody book={book} index={leftIndex} stacks={stacks} recipes={recipes} />
                </article>
                {!mobile ? (
                  <article className="relative p-6">
                    {rightIndex !== leftIndex ? <PageBody book={book} index={rightIndex} stacks={stacks} recipes={recipes} /> : <p className="text-sm text-[#5c584e]">End of this book record.</p>}
                  </article>
                ) : null}
                {flipping ? (
                  <div
                    className="pointer-events-none absolute inset-y-0 w-1/2 bg-[#f3ead8] shadow-xl"
                    style={{
                      left: flipping === "next" ? "50%" : "0%",
                      transformOrigin: flipping === "next" ? "left center" : "right center",
                      animation: `${flipping === "next" ? "curlNext" : "curlPrev"} 0.56s ease forwards`,
                      backfaceVisibility: "hidden",
                    }}
                  />
                ) : null}
                <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-10 -translate-x-1/2 bg-gradient-to-r from-black/10 via-black/5 to-black/10 md:block" />
              </div>
              <div className="flex items-center justify-between border-t border-black/10 px-4 py-3">
                <button type="button" onClick={() => go(-1)} disabled={spread === 0} className="rounded-full border border-black/15 px-3 py-1.5 text-sm disabled:opacity-40">
                  Previous page
                </button>
                <p className="hidden text-xs text-[#5c584e] sm:block">Arrow keys, swipe, or these buttons flip the page.</p>
                <button type="button" onClick={() => go(1)} disabled={spread >= lastSpread} className="rounded-full border border-black/15 px-3 py-1.5 text-sm disabled:opacity-40">
                  Next page
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <style>{`
        @keyframes curlNext { from { transform: rotateY(0deg); } to { transform: rotateY(-180deg); } }
        @keyframes curlPrev { from { transform: rotateY(0deg); } to { transform: rotateY(180deg); } }
      `}</style>
      <span className="sr-only">{step}</span>
    </div>
  );
}

function PageBody({
  book,
  index,
  stacks,
  recipes,
}: {
  book: ShelfBook;
  index: number;
  stacks: ReturnType<typeof bookStacks>;
  recipes: ReturnType<typeof bookRecipes>;
}) {
  if (index === 0) {
    return (
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7a6a4a]">{LEVEL_LABELS[book.level] || book.level}</p>
        <h2 id="book-reader-title" className="mt-3 font-heading text-3xl leading-tight">{book.title}</h2>
        <p className="mt-3 text-sm">{book.authors.join(", ")} · {book.year}</p>
        <p className="mt-6 text-sm leading-6">{book.topics.join(" · ")}</p>
      </div>
    );
  }
  if (index === 1) {
    return (
      <div>
        <h3 className="font-heading text-2xl">About this book</h3>
        <p className="mt-4 text-sm leading-7">{book.about}</p>
      </div>
    );
  }
  if (index === 2) {
    return (
      <div>
        <h3 className="font-heading text-2xl">What you will learn</h3>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6">
          {book.learn.map((item) => <li key={item}>{item}</li>)}
        </ol>
      </div>
    );
  }
  if (index === 3) {
    return (
      <div>
        <h3 className="font-heading text-2xl">Who it is for</h3>
        <p className="mt-4 text-sm leading-7">{book.audience}</p>
        <h4 className="mt-6 text-sm font-medium">Prerequisites</h4>
        <p className="mt-2 text-sm leading-6">{book.prerequisites}</p>
      </div>
    );
  }
  if (index === 4) {
    return (
      <div>
        <h3 className="font-heading text-2xl">License</h3>
        <p className="mt-4 text-sm font-medium">{book.license}</p>
        <p className="mt-3 text-sm leading-7">{book.licenseNote}</p>
      </div>
    );
  }
  if (index === 5) {
    return (
      <div>
        <h3 className="font-heading text-2xl">Related catalog work</h3>
        <ul className="mt-4 space-y-2 text-sm">
          {stacks.map((stack) => (
            <li key={stack.slug}><Link href={`/resources/${stack.slug}`} className="text-[#1a73e8] hover:underline">{stack.title}</Link></li>
          ))}
        </ul>
        <ul className="mt-4 space-y-2 text-sm">
          {recipes.map((recipe) => (
            <li key={recipe.id}><Link href={`/lab/${recipe.id}`} className="text-[#1a73e8] hover:underline">{recipe.title}</Link></li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div>
      <h3 className="font-heading text-2xl">Read free</h3>
      <p className="mt-4 text-sm leading-7">Open the official source. RoboAtlas does not host the book file.</p>
      <a href={bookReadUrl(book)} target="_blank" className="mt-6 inline-flex h-10 items-center rounded-xl bg-[#1a73e8] px-5 text-sm font-medium text-white hover:bg-[#4285f4]" rel="noreferrer">
        Read free
      </a>
    </div>
  );
}
