import { COMPAT_ROWS } from "@/lib/compat";
import { domains, learningPaths, resources } from "@/lib/catalog";
import { DOMAIN_DEPTH } from "@/lib/trust";

export function GET() {
  const lines = [
    "# SARISA Robotics",
    "",
    "Robotics decision hub: verified stacks, domain plates, compatibility matrix, and browser-local tools.",
    "",
    "## Domains",
    ...domains.map((domain) => `- ${domain.name} (${DOMAIN_DEPTH[domain.slug]}): /domains/${domain.slug}`),
    "",
    "## Compatibility",
    ...COMPAT_ROWS.map((row) => `- ${row.ros}: ${row.ubuntu}, ${row.gazebo}, EOL ${row.eol}`),
    "",
    "## Stacks",
    ...resources.map((resource) => `- ${resource.title}: /resources/${resource.slug}`),
    "",
    "## Start and library",
    "- /start",
    "- /library",
    "",
    "## Paths",
    ...learningPaths.map((path) => `- ${path.title}: /learn/${path.slug}`),
    "",
    "## Tools",
    "- /workbench?tool=compat",
    "- /workbench?tool=urdf",
    "- /workbench?tool=qos",
    "- /workbench?tool=drive",
    "- /compare",
    "- /changelog",
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
