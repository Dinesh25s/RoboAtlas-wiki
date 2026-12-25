import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  DOMAIN_LABELS,
  TYPE_LABELS,
  USE_LABELS,
  activityLabel,
  formatStars,
  type Resource,
} from "@/lib/catalog";

export function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <Link href={`/resources/${resource.slug}`} className="panel flex h-full flex-col gap-3 p-5 transition-colors hover:border-brass/70">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{USE_LABELS[resource.use_class || "unverified"]}</Badge>
        <Badge variant="outline">{TYPE_LABELS[resource.resource_type] || resource.resource_type}</Badge>
      </div>
      <div>
        <h3 className="text-xl leading-snug text-foreground">{resource.title}</h3>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          {resource.github_id || "No public repository"} · {DOMAIN_LABELS[resource.primary_domain] || resource.primary_domain}
        </p>
      </div>
      <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{resource.short_description}</p>
      <div className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-2 font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
        <span>{resource.license_spdx || "License not verified"}</span>
        <span>{formatStars(resource.repository_stars)}</span>
        <span>{activityLabel(resource)}</span>
        <span>{(resource.current_ros_distributions || []).slice(0, 3).join(", ") || "ROS not listed"}</span>
      </div>
    </Link>
  );
}
