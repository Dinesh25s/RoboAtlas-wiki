import { Suspense } from "react";
import { WorkbenchClient } from "@/components/workbench-client";

export const metadata = { title: "Workbench" };

export default function WorkbenchPage() {
  return (
    <Suspense fallback={<div className="shell py-16 text-muted-foreground">Loading instruments…</div>}>
      <WorkbenchClient />
    </Suspense>
  );
}
