import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell py-20">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal">No lock</p>
      <h1 className="mt-3 text-4xl sm:text-6xl">That stack or page is not in the catalog.</h1>
      <Link href="/explore" className="mt-6 inline-block text-brass">Return to the explorer</Link>
    </div>
  );
}
