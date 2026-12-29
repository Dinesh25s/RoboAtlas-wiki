import feedsJson from "@/data/feeds.json";

export type WikiPaper = (typeof feedsJson.papers)[number];
export type LandmarkPaper = (typeof feedsJson.landmark)[number];
export type WikiRepository = (typeof feedsJson.repositories)[number];

export const FEEDS_CHECKED = feedsJson.checked;
export const FEEDS_NOTE = feedsJson.note;
export const wikiPapers = feedsJson.papers as WikiPaper[];
export const landmarkPapers = (("landmark" in feedsJson ? feedsJson.landmark : []) || []) as LandmarkPaper[];
export const wikiRepositories = feedsJson.repositories as WikiRepository[];

export function getLandmarkPaper(id: string) {
  return landmarkPapers.find((paper) => paper.id === id);
}
