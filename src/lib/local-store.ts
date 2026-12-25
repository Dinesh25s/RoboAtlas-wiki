"use client";

import { useSyncExternalStore } from "react";

export const STORE_EVENT = "wepidi-store";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(STORE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(STORE_EVENT, onStoreChange);
  };
}

function legacyKey(key: string) {
  if (key.startsWith("wepidi")) return `sarisa${key.slice("wepidi".length)}`;
  return null;
}

export function readJson<T>(key: string, fallback: T): T {
  try {
    const current = localStorage.getItem(key);
    if (current) return JSON.parse(current) as T;
    const previous = legacyKey(key);
    const raw = previous ? localStorage.getItem(previous) : null;
    if (raw) {
      localStorage.setItem(key, raw);
      return JSON.parse(raw) as T;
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
