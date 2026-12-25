import { COMPAT_ROWS } from "@/lib/compat";
import { domains, learningPaths, resources } from "@/lib/catalog";
import { DOMAIN_DEPTH, MATRIX_SYNC } from "@/lib/trust";

export function GET() {
  return Response.json({
    name: "SARISA Robotics",
    matrixSync: MATRIX_SYNC,
    domains: domains.map((domain) => ({
      slug: domain.slug,
      name: domain.name,
      depth: DOMAIN_DEPTH[domain.slug],
      href: `/domains/${domain.slug}`,
    })),
    stacks: resources.map((resource) => ({
      slug: resource.slug,
      title: resource.title,
      href: `/resources/${resource.slug}`,
      license: resource.license_spdx,
      ros: resource.current_ros_distributions,
    })),
    compatibility: COMPAT_ROWS,
    start: "/start",
    library: "/library",
    paths: learningPaths.map((path) => ({ slug: path.slug, title: path.title, href: `/learn/${path.slug}` })),
    tools: [
      "/workbench?tool=compat",
      "/workbench?tool=urdf",
      "/workbench?tool=qos",
      "/workbench?tool=drive",
      "/compare",
    ],
  });
}
