import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell py-20">
      <p className="text-sm font-medium text-primary">Not found</p>
      <h1 className="mt-3 text-4xl sm:text-5xl">That stack or page is not in the catalog.</h1>
      <Link href="/explore" className="mt-6 inline-block font-medium text-primary">Return to the catalog</Link>
    </div>
  );
}
