import { Suspense } from "react";
import { ExploreClient } from "@/components/explore-client";

export const metadata = { title: "Explore" };

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="shell py-16 text-muted-foreground">Loading the catalog…</div>}>
      <ExploreClient />
    </Suspense>
  );
}
