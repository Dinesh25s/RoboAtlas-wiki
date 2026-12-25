"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Bookmark, Menu, Search, Volume2, VolumeX } from "lucide-react";
import { useExperience } from "@/components/experience";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { resources, searchResources } from "@/lib/catalog";

const NAV = [
  { href: "/domains", label: "Domains" },
  { href: "/explore", label: "Catalog" },
  { href: "/learn", label: "Learn" },
  { href: "/labs/ground", label: "3D bays" },
  { href: "/workbench", label: "Workbench" },
  { href: "/compare", label: "Compare" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const experience = useExperience();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const hits = useMemo(() => searchResources(query).slice(0, 8), [query]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-xl">
      <div className="shell flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => experience.cue("page")}>
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
            S
          </span>
          <span className="text-sm font-semibold tracking-tight">SARISA Robotics</span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`) || (item.href === "/explore" && pathname.startsWith("/resources")) || (item.href === "/labs/ground" && pathname.startsWith("/labs"));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => experience.cue("tick")}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  active ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-1.5">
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
          <Button variant="ghost" size="icon" aria-label="Search the catalog" onClick={() => setOpen(true)}>
            <Search />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Saved stacks" nativeButton={false} render={<Link href="/saved" />}>
            <Bookmark />
          </Button>
          <Sheet open={menu} onOpenChange={setMenu}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" />}>
              <Menu />
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm">
              <SheetHeader>
                <SheetTitle>SARISA Robotics</SheetTitle>
              </SheetHeader>
              <nav className="mt-6 flex flex-col gap-1 px-4">
                <Link
                  href="/"
                  onClick={() => setMenu(false)}
                  aria-current={pathname === "/" ? "page" : undefined}
                  className={`rounded-lg px-3 py-3 text-base ${pathname === "/" ? "bg-muted font-medium" : "text-foreground"}`}
                >
                  Home
                </Link>
                {NAV.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenu(false)}
                    aria-current={pathname === item.href || pathname.startsWith(`${item.href}/`) ? "page" : undefined}
                    className={`rounded-lg px-3 py-3 text-base ${pathname === item.href || pathname.startsWith(`${item.href}/`) ? "bg-muted font-medium" : "text-foreground"}`}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link href="/case-studies" onClick={() => setMenu(false)} className="rounded-lg px-3 py-3 text-base">
                  Case studies
                </Link>
                <Link href="/saved" onClick={() => setMenu(false)} className="rounded-lg px-3 py-3 text-base">
                  Saved stacks
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Search {resources.length} stacks</DialogTitle>
          </DialogHeader>
          <Input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nav2, PX4, MuJoCo, OpenVLA…"
          />
          <div className="max-h-80 overflow-y-auto">
            {hits.length === 0 ? (
              <p className="px-1 py-6 text-sm text-muted-foreground">No stack matches that search.</p>
            ) : (
              hits.map((resource) => (
                <Link
                  key={resource.slug}
                  href={`/resources/${resource.slug}`}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-2 py-3 hover:bg-muted"
                >
                  <div className="text-sm font-medium">{resource.title}</div>
                  <div className="text-xs text-muted-foreground">{resource.short_description}</div>
                </Link>
              ))
            )}
          </div>
          <Link href={`/explore?q=${encodeURIComponent(query)}`} onClick={() => setOpen(false)} className="text-sm font-medium text-primary">
            Open the catalog
          </Link>
        </DialogContent>
      </Dialog>
    </header>
  );
}
