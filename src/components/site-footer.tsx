import Link from "next/link";
import { GITHUB_CATALOG_URL, GITHUB_SITE_URL, SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-black/5">
      <div className="shell flex flex-col gap-3 py-5 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
        <p>{SITE_NAME} · all robotics in one place · Catalog checked 25 Dec 2026</p>
        <div className="flex flex-wrap gap-4">
          <Link href="/wiki" className="hover:text-foreground">Wiki</Link>
          <Link href="/catalog" className="hover:text-foreground">Catalog</Link>
          <Link href="/open-source" className="hover:text-foreground">Open source</Link>
          {GITHUB_SITE_URL ? (
            <a href={GITHUB_SITE_URL} className="hover:text-foreground" rel="noreferrer">GitHub</a>
          ) : null}
          {GITHUB_CATALOG_URL ? (
            <a href={GITHUB_CATALOG_URL} className="hover:text-foreground" rel="noreferrer">Catalog repo</a>
          ) : null}
          <Link href="/support" className="hover:text-foreground">Support</Link>
          <Link href="/start" className="hover:text-foreground">Start</Link>
          <Link href="/library" className="hover:text-foreground">Library</Link>
          <Link href="/changelog" className="hover:text-foreground">Changelog</Link>
          <Link href="/about" className="hover:text-foreground">Verification</Link>
          <Link href="/llms.txt" className="hover:text-foreground">llms.txt</Link>
        </div>
      </div>
    </footer>
  );
}
