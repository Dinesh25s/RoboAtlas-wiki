import type { MetadataRoute } from "next";
import {
  architectures,
  caseStudies,
  collections,
  domains,
  guides,
  learningPaths,
  resources,
} from "@/lib/catalog";
import { labRecipes } from "@/lib/lab";
import { shelfBooks } from "@/lib/books";
import { absoluteUrl, CATALOG_CHECKED } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(`${CATALOG_CHECKED}T00:00:00Z`);
  const staticPaths = [
    "/",
    "/domains",
    "/explore",
    "/tools",
    "/workbench",
    "/compare",
    "/learn",
    "/start",
    "/library",
    "/wiki",
    "/wiki/papers",
    "/wiki/papers/landmark",
    "/wiki/projects",
    "/lab",
    "/catalog",
    "/open-source",
    "/support",
    "/changelog",
    "/about",
    "/architectures",
    "/collections",
    "/case-studies",
    "/labs/ground",
    "/labs/air",
    "/labs/water",
    "/labs/space",
    "/labs/humanoids",
    "/saved",
  ];

  return [
    ...staticPaths.map((path) => ({ url: absoluteUrl(path), lastModified })),
    { url: absoluteUrl("/domains/core-stack"), lastModified },
    ...domains.map((domain) => ({ url: absoluteUrl(`/domains/${domain.slug}`), lastModified })),
    ...resources.map((resource) => ({ url: absoluteUrl(`/resources/${resource.slug}`), lastModified })),
    ...learningPaths.map((path) => ({ url: absoluteUrl(`/learn/${path.slug}`), lastModified })),
    ...guides.map((guide) => ({ url: absoluteUrl(`/guides/${guide.slug}`), lastModified })),
    ...architectures.map((item) => ({ url: absoluteUrl(`/architectures/${item.slug}`), lastModified })),
    ...collections.map((item) => ({ url: absoluteUrl(`/collections/${item.slug}`), lastModified })),
    ...caseStudies.map((item) => ({ url: absoluteUrl(`/case-studies/${item.slug}`), lastModified })),
    ...labRecipes.map((recipe) => ({ url: absoluteUrl(`/lab/${recipe.id}`), lastModified })),
    ...shelfBooks.map((book) => ({ url: absoluteUrl(`/library/${book.id}`), lastModified })),
  ];
}
