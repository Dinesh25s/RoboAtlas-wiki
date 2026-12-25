export type ThemeName = "light" | "dark";

const KEY = "wepidi_theme";
const LEGACY_KEY = "sarisa_theme";
export const THEME_EVENT = "wepidi-theme";

export function readStoredTheme(): ThemeName | null {
  try {
    const value = localStorage.getItem(KEY) || localStorage.getItem(LEGACY_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

export function systemTheme(): ThemeName {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyTheme(theme: ThemeName) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function setTheme(theme: ThemeName) {
  localStorage.setItem(KEY, theme);
  applyTheme(theme);
}

export function currentTheme(): ThemeName {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}
