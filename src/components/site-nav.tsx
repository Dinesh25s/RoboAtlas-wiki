"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { domains } from "@/lib/catalog";

const PRIMARY = [
  { href: "/", label: "Overview" },
  { href: "/domains", label: "Domains" },
  { href: "/explore", label: "Catalog" },
  { href: "/case-studies", label: "Case studies" },
  { href: "/learn", label: "Learn" },
  { href: "/labs/ground", label: "3D bays" },
  { href: "/workbench", label: "Workbench" },
  { href: "/compare", label: "Compare" },
];

const REFERENCE = [
  { href: "/architectures", label: "Architectures" },
  { href: "/collections", label: "Collections" },
  { href: "/saved", label: "Saved stacks" },
  { href: "/about", label: "Verification" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/explore") return pathname.startsWith("/explore") || pathname.startsWith("/resources");
  if (href === "/labs/ground") return pathname.startsWith("/labs");
  if (href === "/domains") return pathname === "/domains";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteNav() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-12 hidden h-[calc(100vh-3rem)] w-56 shrink-0 overflow-y-auto border-r border-sidebar-border bg-sidebar lg:block">
      <nav className="px-3 py-4" aria-label="Catalog">
        <p className="px-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Catalog</p>
        <ul className="mt-2 space-y-0.5">
          {PRIMARY.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-sm px-2 py-1.5 text-sm ${
                    active ? "bg-sidebar-accent font-medium text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
                {item.href === "/domains" ? (
                  <ul className="mb-1 ml-2 border-l border-border pl-2">
                    {domains.map((domain) => {
                      const domainActive = pathname === `/domains/${domain.slug}`;
                      return (
                        <li key={domain.slug}>
                          <Link
                            href={`/domains/${domain.slug}`}
                            aria-current={domainActive ? "page" : undefined}
                            className={`block rounded-sm px-2 py-1 text-[13px] ${
                              domainActive ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {domain.shortLabel}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
        <p className="mt-5 px-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Reference</p>
        <ul className="mt-2 space-y-0.5">
          {REFERENCE.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-sm px-2 py-1.5 text-sm ${
                    active ? "bg-sidebar-accent font-medium text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
