import { Suspense } from "react";
import { CompareClient } from "@/components/compare-client";

export const metadata = { title: "Compare" };

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="shell py-16 text-muted-foreground">Loading comparison…</div>}>
      <CompareClient />
    </Suspense>
  );
}
