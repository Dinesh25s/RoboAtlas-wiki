import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="shell flex flex-col gap-4 py-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <p>SARISA Robotics · Catalog checked 25 Dec 2026 · Planning tools stay in this browser</p>
        <div className="flex flex-wrap gap-4">
          <Link href="/about" className="hover:text-foreground">Verification</Link>
          <Link href="/architectures" className="hover:text-foreground">Architectures</Link>
          <Link href="/collections" className="hover:text-foreground">Collections</Link>
          <Link href="/case-studies" className="hover:text-foreground">Case studies</Link>
          <Link href="/labs/ground" className="hover:text-foreground">3D bays</Link>
          <Link href="/workbench" className="hover:text-foreground">Workbench</Link>
        </div>
      </div>
    </footer>
  );
}
