import { COMPAT_ROWS } from "@/lib/compat";
import { domains, learningPaths, resources } from "@/lib/catalog";
import { wikiPapers, wikiRepositories } from "@/lib/feeds";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import { DOMAIN_DEPTH } from "@/lib/trust";

export function GET() {
  const lines = [
    `# ${SITE_NAME}`,
    "",
    `${SITE_TAGLINE}. Open wiki for verified stacks, domain plates, papers, GitHub records, and browser-local tools.`,
    "",
    "## Wiki",
    "- /wiki",
    "- /wiki/papers",
    "- /wiki/projects",
    "- /catalog",
    "- /open-source",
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
    "## Papers",
    ...wikiPapers.map((paper) => `- ${paper.title}: ${paper.url}`),
    "",
    "## GitHub records",
    ...wikiRepositories.map((repo) => `- ${repo.title}: ${repo.href}`),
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
