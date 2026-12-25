import Link from "next/link";
import {
  USE_LABELS,
  activityLabel,
  formatDate,
  formatStars,
  type Resource,
} from "@/lib/catalog";
import { TIER_LABEL, eolWarnings, verificationTier } from "@/lib/trust";

export function ResourceTable({ resources }: { resources: Resource[] }) {
  if (resources.length === 0) {
    return <p className="border border-border px-4 py-6 text-sm text-muted-foreground">No stacks in this list.</p>;
  }

  return (
    <div>
      <p className="mb-2 text-xs text-muted-foreground md:hidden">Swipe the table sideways for license, ROS, activity, and dates.</p>
      <div className="overflow-x-auto border border-border">
        <table className="data-table min-w-[760px]">
        <thead>
          <tr>
            <th>Stack</th>
            <th>Trust</th>
            <th>License</th>
            <th>ROS</th>
            <th>Activity</th>
            <th>Stars</th>
            <th>Last push</th>
          </tr>
        </thead>
        <tbody>
          {resources.map((resource) => (
            <tr key={resource.slug}>
              <td className="min-w-48">
                <Link href={`/resources/${resource.slug}`}>{resource.title}</Link>
                <div className="mt-0.5 text-xs text-muted-foreground">{resource.github_id || "No public repository"}</div>
              </td>
              <td>
                <div className="whitespace-nowrap font-mono text-xs text-emerald-700 dark:text-emerald-400">{TIER_LABEL[verificationTier(resource)]}</div>
                {eolWarnings(resource)[0] ? <div className="mt-0.5 text-xs text-amber-700 dark:text-amber-400">{eolWarnings(resource)[0]}</div> : null}
              </td>
              <td>
                <div className="whitespace-nowrap">{resource.license_spdx || "SPDX not declared"}</div>
                <div className="text-xs text-muted-foreground">{USE_LABELS[resource.use_class || "unverified"]}</div>
              </td>
              <td className="whitespace-nowrap">{(resource.current_ros_distributions || []).slice(0, 3).join(", ") || "Not listed"}</td>
              <td className="whitespace-nowrap">{activityLabel(resource)}</td>
              <td className="whitespace-nowrap tabular-nums">{formatStars(resource.repository_stars)}</td>
              <td className="whitespace-nowrap">{formatDate(resource.latest_repository_update)}</td>
            </tr>
          ))}
        </tbody>
        </table>
      </div>
    </div>
  );
}
