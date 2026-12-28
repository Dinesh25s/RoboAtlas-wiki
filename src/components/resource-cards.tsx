import Link from "next/link";
import { DOMAIN_LABELS, TYPE_LABELS, activityLabel, type Resource } from "@/lib/catalog";

export function ResourceCards({ resources }: { resources: Resource[] }) {
  if (resources.length === 0) {
    return <p className="border border-border px-4 py-6 text-sm text-muted-foreground">No stacks in this list.</p>;
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {resources.map((resource) => (
        <li key={resource.slug}>
          <Link href={`/resources/${resource.slug}`} className="float-card flex h-full flex-col p-4 hover:-translate-y-0.5">
            <h2 className="text-base leading-6">{resource.title}</h2>
            <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{resource.short_description}</p>
            <p className="mt-3 text-xs text-muted-foreground">
              {DOMAIN_LABELS[resource.primary_domain] || resource.domain_group} · {TYPE_LABELS[resource.resource_type] || resource.resource_type}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {resource.license_spdx || "license not verified"} · {(resource.current_ros_distributions || []).slice(0, 3).join(", ") || "ROS not listed"} · {activityLabel(resource)}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
