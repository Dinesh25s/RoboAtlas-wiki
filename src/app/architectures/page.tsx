import Link from "next/link";
import { architectures } from "@/lib/catalog";

export const metadata = { title: "Architectures" };

export default function ArchitecturesPage() {
  return (
    <div className="shell py-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal">Reference designs</p>
      <h1 className="mt-2 text-4xl sm:text-6xl">Six stack blueprints</h1>
      <div className="mt-8 grid gap-4">
        {architectures.map((item) => (
          <Link key={item.slug} href={`/architectures/${item.slug}`} className="panel p-6">
            <p className="font-mono text-xs text-brass">{item.code} · {item.ros_distro}</p>
            <h2 className="mt-2 text-2xl">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
