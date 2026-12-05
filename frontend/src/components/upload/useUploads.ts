"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  EMPTY_UPLOADS,
  buildBatch,
  nextStageIn,
  normalizeUploads,
  type AddedScript,
  type UploadsState,
} from "@/data/upload";
import { useStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";

/**
 * Re-renders when an added file moves on to its next stage (cleaning →
 * reading → ready), and not otherwise. `refresh` restarts the clock when a
 * file is added, so its stage is timed from that moment.
 */
function useStageClock(state: UploadsState): [number, () => void] {
  const [now, setNow] = useState(() => Date.now());
  const wait = nextStageIn(state, now);

  useEffect(() => {
    if (wait === null) return;
    const timer = setTimeout(() => setNow(Date.now()), wait);
    return () => clearTimeout(timer);
  }, [wait, now]);

  const refresh = useCallback(() => setNow(Date.now()), []);
  return [now, refresh];
}

/** The Section A batch and everything the teacher can do to it. Saved in this browser only. */
export function useUploads() {
  const [raw, setRaw] = useStore<unknown>(STORE_KEYS.uploads, EMPTY_UPLOADS);
  const state = useMemo(() => normalizeUploads(raw), [raw]);
  const [now, refresh] = useStageClock(state);
  const rows = useMemo(() => buildBatch(state, now), [state, now]);

  const update = useCallback(
    (change: (current: UploadsState) => UploadsState) => setRaw((prev: unknown) => change(normalizeUploads(prev))),
    [setRaw],
  );

  const requestPhoto = useCallback(
    (roll: number) => update((s) => ({ ...s, requested: { ...s.requested, [roll]: new Date().toISOString() } })),
    [update],
  );

  const undoRequest = useCallback(
    (roll: number) =>
      update((s) => ({ ...s, requested: Object.fromEntries(Object.entries(s.requested).filter(([key]) => key !== String(roll))) })),
    [update],
  );

  const match = useCallback(
    (id: string, roll: number) => update((s) => ({ ...s, matched: { ...s.matched, [id]: roll } })),
    [update],
  );

  /** Turns queued files into rows of the batch; returns their ids, in order. */
  const addFiles = useCallback(
    (files: readonly { name: string; size: number }[]): string[] => {
      const addedAt = Date.now();
      const added: AddedScript[] = files.map((file, i) => ({ id: `file-${addedAt}-${i}`, fileName: file.name, size: file.size, addedAt }));
      update((s) => ({ ...s, added: [...added, ...s.added] }));
      refresh();
      return added.map((file) => file.id);
    },
    [update, refresh],
  );

  const markScripts = useCallback(
    (ids: readonly string[]) => update((s) => ({ ...s, marked: [...new Set([...s.marked, ...ids])] })),
    [update],
  );

  return { rows, requestPhoto, undoRequest, match, addFiles, markScripts };
}
