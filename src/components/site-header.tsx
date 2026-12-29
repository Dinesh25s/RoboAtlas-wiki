"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Coffee, Menu, Search, Volume2, VolumeX } from "lucide-react";
import { useExperience } from "@/components/experience";
import { SavedCount } from "@/components/saved-count";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { searchHub, searchHubGroups } from "@/lib/search-index";
import { GITHUB_CATALOG_URL, GITHUB_SITE_URL, SITE_NAME, SITE_WORDMARK } from "@/lib/site";

const NAV = [
  { href: "/explore", label: "Catalog" },
  { href: "/domains", label: "Domains" },
  { href: "/learn", label: "Learn" },
  { href: "/lab", label: "Lab" },
  { href: "/workbench", label: "Tools" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const experience = useExperience();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setQuery("");
        setActive(0);
        setOpen(true);
      }
      if (!typing && event.key === "/") {
        event.preventDefault();
        setQuery("");
        setActive(0);
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const hits = useMemo(() => searchHub(query), [query]);
  const groups = useMemo(() => searchHubGroups(query), [query]);
  const groupedHits = groups.flatMap((group) => group.hits);

  function openSearch() {
    setQuery("");
    setActive(0);
    setOpen(true);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-background/85 backdrop-blur-md">
      <div className="flex h-[53px] items-center justify-between gap-3 px-5">
        <Link href="/" className="flex items-center gap-2" onClick={() => experience.cue("page")}>
          <span className="text-[15px] font-medium tracking-[-0.03em]">{SITE_WORDMARK}</span>
        </Link>
        <nav className="hidden items-center gap-4 lg:flex" aria-label="Primary">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href || pathname.startsWith(`${item.href}/`) ? "page" : undefined}
              className={`text-sm ${pathname === item.href || pathname.startsWith(`${item.href}/`) ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <Button variant="outline" className="hidden h-8 min-w-52 justify-between px-3 text-muted-foreground sm:inline-flex" onClick={openSearch}>
            <span className="flex items-center gap-2">
              <Search className="size-3.5" />
              Search
            </span>
            <kbd className="font-mono text-[11px]">/</kbd>
          </Button>
          <Link href="/support" aria-label="Support the wiki" className={buttonVariants({ variant: "ghost", size: "icon" })}>
            <Coffee />
          </Link>
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            aria-label={experience.soundOn ? "Mute interface sound" : "Turn on interface sound"}
            aria-pressed={experience.soundOn}
            onClick={() => {
              if (experience.soundOn) experience.powerOff();
              else void experience.powerOn();
            }}
          >
            {experience.soundOn ? <Volume2 /> : <VolumeX />}
          </Button>
          <Button variant="ghost" size="icon" aria-label="Search the catalog" className="sm:hidden" onClick={openSearch}>
            <Search />
          </Button>
          <SavedCount />
          <Sheet open={menu} onOpenChange={setMenu}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" />}>
              <Menu />
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm">
              <SheetHeader>
                <SheetTitle>{SITE_NAME}</SheetTitle>
              </SheetHeader>
              <nav className="mt-4 flex flex-col px-3">
                <Link href="/" onClick={() => setMenu(false)} className="border-b border-border px-2 py-2.5 text-sm">
                  Home
                </Link>
                {NAV.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenu(false)}
                    className="border-b border-border px-2 py-2.5 text-sm"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link href="/library" onClick={() => setMenu(false)} className="border-b border-border px-2 py-2.5 text-sm">
                  Library
                </Link>
                <Link href="/open-source" onClick={() => setMenu(false)} className="border-b border-border px-2 py-2.5 text-sm">
                  Open source
                </Link>
                {GITHUB_SITE_URL ? (
                  <a href={GITHUB_SITE_URL} onClick={() => setMenu(false)} className="border-b border-border px-2 py-2.5 text-sm" rel="noreferrer">
                    Wiki on GitHub
                  </a>
                ) : null}
                {GITHUB_CATALOG_URL ? (
                  <a href={GITHUB_CATALOG_URL} onClick={() => setMenu(false)} className="border-b border-border px-2 py-2.5 text-sm" rel="noreferrer">
                    Catalog on GitHub
                  </a>
                ) : null}
                <Link href="/support" onClick={() => setMenu(false)} className="border-b border-border px-2 py-2.5 text-sm">
                  Support
                </Link>
                <Link href="/changelog" onClick={() => setMenu(false)} className="border-b border-border px-2 py-2.5 text-sm">
                  Changelog
                </Link>
                <Link href="/saved" onClick={() => setMenu(false)} className="px-2 py-2.5 text-sm">
                  Saved stacks
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (next) openSearch();
          else setOpen(false);
        }}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Search stacks, library, paths, papers, and lab recipes</DialogTitle>
          </DialogHeader>
          <Input
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setActive((current) => Math.min(current + 1, Math.max((query.trim() ? groupedHits.length : hits.length) - 1, 0)));
              }
              if (event.key === "ArrowUp") {
                event.preventDefault();
                setActive((current) => Math.max(current - 1, 0));
              }
              const choices = query.trim() ? groupedHits : hits;
              if (event.key === "Enter" && choices[active]) {
                event.preventDefault();
                setOpen(false);
                const href = choices[active].href;
                if (href.startsWith("http")) window.location.assign(href);
                else router.push(href);
              }
            }}
            placeholder="Nav2, PX4, Jazzy, URDF…"
          />
          <div className="max-h-80 overflow-y-auto">
            {query.trim() ? (
              groups.length === 0 ? (
                <p className="px-1 py-6 text-sm text-muted-foreground">No match for that search.</p>
              ) : (
                groups.map((group) => (
                  <section key={group.label} className="mb-3">
                    <p className="px-1 py-1 text-xs font-medium text-muted-foreground">{group.label} · {group.hits.length}</p>
                    {group.hits.map((hit) => {
                      const index = groupedHits.findIndex((item) => item.href === hit.href && item.title === hit.title);
                      const className = `block border-b border-border px-1 py-2.5 hover:bg-muted ${index === active ? "bg-muted" : ""}`;
                      const body = (
                        <>
                          <div className="text-sm font-medium">{hit.title}</div>
                          <div className="text-xs text-muted-foreground">{hit.detail}</div>
                        </>
                      );
                      return hit.href.startsWith("http") ? (
                        <a key={`${hit.kind}-${hit.href}-${hit.title}`} href={hit.href} onClick={() => setOpen(false)} className={className} rel="noreferrer">
                          {body}
                        </a>
                      ) : (
                        <Link key={`${hit.kind}-${hit.href}-${hit.title}`} href={hit.href} onClick={() => setOpen(false)} className={className}>
                          {body}
                        </Link>
                      );
                    })}
                  </section>
                ))
              )
            ) : hits.length === 0 ? (
              <p className="px-1 py-6 text-sm text-muted-foreground">No match for that search.</p>
            ) : (
              hits.map((hit, index) => (
                <Link
                  key={`${hit.kind}-${hit.href}-${hit.title}`}
                  href={hit.href}
                  onClick={() => setOpen(false)}
                  className={`block border-b border-border px-1 py-2.5 hover:bg-muted ${index === active ? "bg-muted" : ""}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-medium">{hit.title}</div>
                    <div className="font-mono text-[11px] text-muted-foreground">{hit.kind}</div>
                  </div>
                  <div className="text-xs text-muted-foreground">{hit.detail}</div>
                </Link>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}
