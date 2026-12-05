"use client";

import { useCallback, useSyncExternalStore } from "react";

/*
 * A tiny localStorage store so the demo remembers what the teacher or student
 * did (marks, approvals, settings, releases) across screens and reloads.
 * Nothing leaves the browser. The server render always uses the initial value,
 * so static pages hydrate without mismatches; saved values apply right after.
 */

const EVENT = "rubrix-store";
const PREFIX = "rubrix:";

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function readStore<T>(key: string, fallback: T): T {
  const raw = storage()?.getItem(key);
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStore<T>(key: string, value: T): void {
  storage()?.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

export function removeStore(key: string): void {
  storage()?.removeItem(key);
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

/** Forget everything the demo saved, e.g. from Settings → Reset demo. */
export function clearDemoData(): void {
  const s = storage();
  if (!s) return;
  const keys = Array.from({ length: s.length }, (_, i) => s.key(i)).filter((k): k is string => !!k?.startsWith(PREFIX));
  for (const key of keys) removeStore(key);
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

// Parsed values are cached by their raw string so snapshots stay referentially stable.
const cache = new Map<string, { raw: string; value: unknown }>();

function snapshot<T>(key: string, initial: T): T {
  const raw = storage()?.getItem(key) ?? null;
  if (raw == null) return initial;
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value: T;
  try {
    value = JSON.parse(raw) as T;
  } catch {
    value = initial;
  }
  cache.set(key, { raw, value });
  return value;
}

type Updater<T> = T | ((prev: T) => T);

/** `const [value, setValue, reset] = useStore(STORE_KEYS.review, initial)` */
export function useStore<T>(key: string, initial: T): [T, (next: Updater<T>) => void, () => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => snapshot(key, initial),
    () => initial,
  );

  const set = useCallback(
    (next: Updater<T>) => {
      const prev = snapshot(key, initial);
      const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      writeStore(key, resolved);
    },
    // `initial` is a fallback for the first read only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  const reset = useCallback(() => removeStore(key), [key]);

  return [value, set, reset];
}
