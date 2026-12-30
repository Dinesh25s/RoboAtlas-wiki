import { Suspense } from "react";
import { WorkbenchClient } from "@/components/workbench-client";

export const metadata = { title: "Tools" };

export default function ToolsPage() {
  return (
    <Suspense fallback={<div className="shell py-16 text-muted-foreground">Loading instruments…</div>}>
      <WorkbenchClient />
    </Suspense>
  );
}
