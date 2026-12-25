import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-black/5">
      <div className="shell flex flex-col gap-3 py-5 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
        <p>SARISA Robotics · Catalog checked 25 Dec 2026 · Planning tools stay in this browser</p>
        <div className="flex flex-wrap gap-4">
          <Link href="/start" className="hover:text-foreground">Start</Link>
          <Link href="/library" className="hover:text-foreground">Library</Link>
          <Link href="/changelog" className="hover:text-foreground">Changelog</Link>
          <Link href="/about" className="hover:text-foreground">Verification</Link>
          <Link href="/architectures" className="hover:text-foreground">Architectures</Link>
          <Link href="/collections" className="hover:text-foreground">Collections</Link>
          <Link href="/case-studies" className="hover:text-foreground">Case studies</Link>
          <Link href="/llms.txt" className="hover:text-foreground">llms.txt</Link>
        </div>
      </div>
    </footer>
  );
}
