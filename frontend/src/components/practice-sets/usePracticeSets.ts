"use client";

import { useCallback } from "react";
import { savedSet, type PracticeSetsState, type QuestionEdit, type SavedSet } from "@/data/practice-sets";
import { useStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";

/** The teacher's approvals, sends and edits, saved in this browser only. */
export function usePracticeSets() {
  const [raw, setRaw] = useStore<unknown>(STORE_KEYS.practiceSets, null);

  const change = useCallback(
    (id: string, next: (current: SavedSet) => SavedSet) =>
      setRaw((prev: unknown) => {
        const state: PracticeSetsState = typeof prev === "object" && prev !== null && !Array.isArray(prev) ? { ...(prev as PracticeSetsState) } : {};
        state[id] = next(savedSet(prev, id));
        return state;
      }),
    [setRaw],
  );

  const read = useCallback((id: string) => savedSet(raw, id), [raw]);

  const approve = useCallback((id: string) => change(id, (s) => ({ ...s, status: "approved" })), [change]);

  const send = useCallback(
    (id: string) => change(id, (s) => (s.status === "approved" ? { ...s, status: "sent", sentAt: new Date().toISOString() } : s)),
    [change],
  );

  /** A new wording sends an approved set back to draft: the teacher approves what goes out. */
  const saveEdit = useCallback(
    (id: string, questionId: number, edit: QuestionEdit) =>
      change(id, (s) => ({
        ...s,
        status: s.status === "sent" ? "sent" : "draft",
        edits: { ...s.edits, [questionId]: edit },
      })),
    [change],
  );

  return { read, approve, send, saveEdit };
}
