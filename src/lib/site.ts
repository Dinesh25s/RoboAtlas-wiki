export const SITE_NAME = "SARISA Robotics";
export const SITE_ORIGIN = process.env.NEXT_PUBLIC_SITE_URL || "https://sarisarobotics.pages.dev";
export const CATALOG_CHECKED = "2026-12-25";

export function absoluteUrl(path: string) {
  return `${SITE_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
}
