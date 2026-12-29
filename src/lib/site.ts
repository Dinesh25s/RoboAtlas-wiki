export const SITE_NAME = "RoboAtlas";
export const SITE_WORDMARK = "RoboAtlas";
export const SITE_TAGLINE = "all robotics in one place";
const FALLBACK_ORIGIN = process.env.NODE_ENV === "production" ? "https://roboatlas.amplify.app" : "http://127.0.0.1:43127";
export const SITE_ORIGIN = process.env.NEXT_PUBLIC_SITE_URL || FALLBACK_ORIGIN;
export const CATALOG_CHECKED = "2026-12-29";
export const BMC_USERNAME = process.env.NEXT_PUBLIC_BMC_USERNAME || "";
export const BMC_URL = BMC_USERNAME ? `https://buymeacoffee.com/${BMC_USERNAME}` : "";
export const GITHUB_SITE_URL = process.env.NEXT_PUBLIC_GITHUB_SITE_URL || "https://github.com/Dinesh25s/RoboAtlas-wiki";
export const GITHUB_CATALOG_URL = process.env.NEXT_PUBLIC_GITHUB_CATALOG_URL || "https://github.com/Dinesh25s/RoboAtlas";

export function absoluteUrl(path: string) {
  return `${SITE_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
}
