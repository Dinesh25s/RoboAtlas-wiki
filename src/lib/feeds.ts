import feedsJson from "@/data/feeds.json";

export type WikiPaper = (typeof feedsJson.papers)[number];
export type WikiRepository = (typeof feedsJson.repositories)[number];

export const FEEDS_CHECKED = feedsJson.checked;
export const FEEDS_NOTE = feedsJson.note;
export const wikiPapers = feedsJson.papers as WikiPaper[];
export const landmarkPapers = (("landmark" in feedsJson ? feedsJson.landmark : []) || []) as WikiPaper[];
export const wikiRepositories = feedsJson.repositories as WikiRepository[];
