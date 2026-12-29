import { COMPAT_ROWS } from "@/lib/compat";
import { domains, learningPaths, resources } from "@/lib/catalog";
import { landmarkPapers, wikiPapers, wikiRepositories } from "@/lib/feeds";
import { labRecipes } from "@/lib/lab";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import { DOMAIN_DEPTH, MATRIX_SYNC } from "@/lib/trust";

export function GET() {
  return Response.json({
    name: SITE_NAME,
    tagline: SITE_TAGLINE,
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
    wiki: "/wiki",
    papers: wikiPapers.map((paper) => ({ id: paper.id, title: paper.title, url: paper.url })),
    landmarkPapers: landmarkPapers.map((paper) => ({ id: paper.id, title: paper.title, url: paper.url, why: paper.why, stackIds: paper.stackIds })),
    lab: labRecipes.map((recipe) => ({ id: recipe.id, title: recipe.title, href: `/lab/${recipe.id}` })),
    projects: wikiRepositories.map((repo) => ({ id: repo.id, title: repo.title, href: repo.href, url: repo.url })),
    start: "/start",
    library: "/library",
    openSource: "/open-source",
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
