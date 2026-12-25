import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="shell flex flex-col gap-4 py-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <p>SARISA Robotics · Field console · Curated by Sarisa Sai Dinesh · Checked 25 Dec 2026</p>
        <div className="flex flex-wrap gap-4">
          <Link href="/about" className="hover:text-foreground">Verification</Link>
          <Link href="/architectures" className="hover:text-foreground">Architectures</Link>
          <Link href="/collections" className="hover:text-foreground">Collections</Link>
          <Link href="/case-studies" className="hover:text-foreground">Case studies</Link>
          <Link href="/labs/ground" className="hover:text-foreground">3D bays</Link>
          <Link href="/workbench" className="hover:text-foreground">Workbench</Link>
          <a href="https://github.com/sarisarobotics" className="hover:text-foreground">GitHub</a>
        </div>
      </div>
    </footer>
  );
}
