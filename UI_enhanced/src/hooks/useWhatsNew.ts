"use client";

import { useSyncExternalStore } from "react";
import { toast } from "sonner";

import { NEW_FEATURES, type NewFeatureKey } from "@/constants/whats-new";

const STORAGE_KEY = "huflit_whats_new_seen";

const listeners = new Set<() => void>();
const EMPTY: readonly string[] = [];
let seenIds: readonly string[] = EMPTY;
let loaded = false;

function readStorage(): readonly string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    return parsed.filter((id): id is string => typeof id === "string");
  } catch {
    return EMPTY;
  }
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  seenIds = readStorage();
}

function subscribe(callback: () => void) {
  ensureLoaded();
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function getSnapshot(): readonly string[] {
  ensureLoaded();
  return seenIds;
}

function getServerSnapshot(): readonly string[] {
  return EMPTY;
}

export function useIsFeatureNew(key: NewFeatureKey): boolean {
  const seen = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return !seen.includes(NEW_FEATURES[key].id);
}

// Marks the feature as seen on first interaction and explains it with a toast.
export function consumeNewFeature(key: NewFeatureKey) {
  if (typeof window === "undefined") return;
  ensureLoaded();
  const feature = NEW_FEATURES[key];
  if (seenIds.includes(feature.id)) return;

  seenIds = [...seenIds, feature.id];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seenIds));
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
  listeners.forEach((listener) => listener());
  toast(feature.title, { description: feature.description, duration: 4500 });
}
