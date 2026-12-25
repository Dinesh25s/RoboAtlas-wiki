"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Bookmark, Menu, Search, Volume2, VolumeX } from "lucide-react";
import { useExperience } from "@/components/experience";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { domains, resources, searchResources } from "@/lib/catalog";

const NAV = [
  { href: "/", label: "Overview" },
  { href: "/domains", label: "Domains" },
  { href: "/explore", label: "Catalog" },
  { href: "/case-studies", label: "Case studies" },
  { href: "/learn", label: "Learn" },
  { href: "/labs/ground", label: "3D bays" },
  { href: "/workbench", label: "Workbench" },
  { href: "/compare", label: "Compare" },
  { href: "/architectures", label: "Architectures" },
  { href: "/collections", label: "Collections" },
  { href: "/about", label: "Verification" },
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
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="flex h-12 items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2" onClick={() => experience.cue("page")}>
          <span className="text-sm font-semibold tracking-tight">SARISA Robotics</span>
        </Link>
        <div className="flex items-center gap-1">
          <Button variant="outline" className="hidden h-8 min-w-52 justify-between px-2.5 text-muted-foreground sm:inline-flex" onClick={() => setOpen(true)}>
            <span className="flex items-center gap-2">
              <Search className="size-3.5" />
              Search stacks
            </span>
            <kbd className="font-mono text-[11px]">⌘K</kbd>
          </Button>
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
          <Button variant="ghost" size="icon" aria-label="Search the catalog" className="sm:hidden" onClick={() => setOpen(true)}>
            <Search />
          </Button>
          <Link href="/saved" aria-label="Saved stacks" className={buttonVariants({ variant: "ghost", size: "icon" })}>
            <Bookmark />
          </Link>
          <Sheet open={menu} onOpenChange={setMenu}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" />}>
              <Menu />
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm">
              <SheetHeader>
                <SheetTitle>SARISA Robotics</SheetTitle>
              </SheetHeader>
              <nav className="mt-4 flex flex-col px-3">
                {NAV.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenu(false)}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={`border-b border-border px-2 py-2.5 text-sm ${pathname === item.href ? "font-medium" : "text-foreground"}`}
                  >
                    {item.label}
                  </Link>
                ))}
                <p className="mt-4 px-2 text-xs font-medium text-muted-foreground">Robot types</p>
                {domains.map((domain) => (
                  <Link
                    key={domain.slug}
                    href={`/domains/${domain.slug}`}
                    onClick={() => setMenu(false)}
                    className="border-b border-border px-2 py-2.5 text-sm"
                  >
                    {domain.name}
                  </Link>
                ))}
                <Link href="/saved" onClick={() => setMenu(false)} className="px-2 py-2.5 text-sm">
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
                  className="block border-b border-border px-1 py-2.5 hover:bg-muted"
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
