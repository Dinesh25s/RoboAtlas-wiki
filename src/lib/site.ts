export const SITE_NAME = "Wepidi Robotics";
export const SITE_WORDMARK = "wepidirobotics";
export const SITE_TAGLINE = "all robotics in one place";
export const SITE_ORIGIN = process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:43127";
export const CATALOG_CHECKED = "2026-12-25";
export const BMC_USERNAME = process.env.NEXT_PUBLIC_BMC_USERNAME || "";
export const BMC_URL = BMC_USERNAME ? `https://buymeacoffee.com/${BMC_USERNAME}` : "";

export function absoluteUrl(path: string) {
  return `${SITE_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
}
