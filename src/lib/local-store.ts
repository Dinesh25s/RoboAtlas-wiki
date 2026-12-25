"use client";

import { useSyncExternalStore } from "react";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("sarisa-store", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("sarisa-store", onStoreChange);
  };
}

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("sarisa-store"));
}

export function useLocalJson<T>(key: string, fallback: T) {
  return useSyncExternalStore(
    subscribe,
    () => JSON.stringify(readJson(key, fallback)),
    () => JSON.stringify(fallback),
  );
}
