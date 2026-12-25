"use client";

import { useSyncExternalStore } from "react";

export const STORE_EVENT = "roboatlas-store";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(STORE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(STORE_EVENT, onStoreChange);
  };
}

function legacyKeys(key: string) {
  if (!key.startsWith("roboatlas")) return [];
  const suffix = key.slice("roboatlas".length);
  return [`wepidi${suffix}`, `sarisa${suffix}`];
}

export function readJson<T>(key: string, fallback: T): T {
  try {
    const current = localStorage.getItem(key);
    if (current) return JSON.parse(current) as T;
    for (const previous of legacyKeys(key)) {
      const raw = localStorage.getItem(previous);
      if (raw) {
        localStorage.setItem(key, raw);
        return JSON.parse(raw) as T;
      }
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(STORE_EVENT));
}

export function useLocalJson<T>(key: string, fallback: T) {
  return useSyncExternalStore(
    subscribe,
    () => JSON.stringify(readJson(key, fallback)),
    () => JSON.stringify(fallback),
  );
}
