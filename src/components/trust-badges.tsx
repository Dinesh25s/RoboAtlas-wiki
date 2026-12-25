import { TIER_LABEL, eolWarnings, lastVerifiedLabel, verificationTier } from "@/lib/trust";
import type { Resource } from "@/lib/catalog";

export function TrustBadges({ resource }: { resource: Resource }) {
  const warnings = eolWarnings(resource);
  return (
    <div className="flex flex-wrap gap-2">
      <span className="border border-border px-2 py-0.5 font-mono text-xs text-emerald-700 dark:text-emerald-400">
        {TIER_LABEL[verificationTier(resource)]}
      </span>
      <span className="border border-border px-2 py-0.5 font-mono text-xs text-muted-foreground">
        Last verified {lastVerifiedLabel(resource)}
      </span>
      {warnings.map((warning) => (
        <span key={warning} className="border border-amber-500/40 px-2 py-0.5 font-mono text-xs text-amber-700 dark:text-amber-400">
          {warning}
        </span>
      ))}
    </div>
  );
}
