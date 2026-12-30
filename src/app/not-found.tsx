import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell py-16">
      <p className="text-xs font-medium text-muted-foreground">Not found</p>
      <h1 className="mt-2 text-[1.75rem]">That stack or page is not in the catalog.</h1>
      <Link href="/domains" className="mt-4 inline-block text-sm text-primary hover:underline">Return to the domains</Link>
    </div>
  );
}
