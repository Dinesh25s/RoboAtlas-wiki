import Link from "next/link";
import { collections } from "@/lib/catalog";

export const metadata = { title: "Collections" };

export default function CollectionsPage() {
  return (
    <div className="shell py-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal">Curated sets</p>
      <h1 className="mt-2 text-4xl sm:text-6xl">Collections</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {collections.map((item) => (
          <Link key={item.slug} href={`/collections/${item.slug}`} className="panel p-6">
            <h2 className="text-2xl">{item.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{item.subtitle}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
