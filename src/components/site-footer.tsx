import Link from "next/link";
import { CATALOG_CHECKED, GITHUB_CATALOG_URL, GITHUB_SITE_URL, SITE_NAME } from "@/lib/site";

const GROUPS = [
  {
    title: "Browse",
    links: [
      { href: "/domains", label: "Domains" },
      { href: "/library", label: "Library" },
      { href: "/lab", label: "Lab" },
      { href: "/tools", label: "Tools" },
      { href: "/about", label: "About" },
    ],
  },
  {
    title: "Keep reading",
    links: [
      { href: "/learn", label: "Learning paths" },
      { href: "/wiki/papers", label: "Papers" },
      { href: "/wiki/papers/landmark", label: "Landmark papers" },
      { href: "/labs/ground", label: "3D bays" },
      { href: "/compare", label: "Compare" },
      { href: "/saved", label: "Saved" },
    ],
  },
  {
    title: "Site",
    links: [
      { href: "/start", label: "Start" },
      { href: "/open-source", label: "Open source" },
      { href: "/changelog", label: "Changelog" },
      { href: "/support", label: "Support" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border">
      <div className="shell grid gap-6 py-10 md:grid-cols-4">
        <p className="text-sm text-muted-foreground">{SITE_NAME} · all robotics in one place · Catalog checked {CATALOG_CHECKED}</p>
        {GROUPS.map((group) => (
          <div key={group.title}>
            <p className="text-sm font-medium">{group.title}</p>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-foreground">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="shell flex flex-wrap gap-4 pb-6 text-xs text-muted-foreground">
        {GITHUB_SITE_URL ? <a href={GITHUB_SITE_URL} className="hover:text-foreground" rel="noreferrer">Wiki on GitHub</a> : null}
        {GITHUB_CATALOG_URL ? <a href={GITHUB_CATALOG_URL} className="hover:text-foreground" rel="noreferrer">Catalog on GitHub</a> : null}
        <a href="/cloud.html" className="hover:text-foreground">Cloud library &amp; submissions</a>
        <Link href="/llms.txt" className="hover:text-foreground">llms.txt</Link>
      </div>
    </footer>
  );
}
