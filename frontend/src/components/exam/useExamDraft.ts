"use client";

import { useCallback } from "react";
import { isExamDraft, SAMPLE_EXAM, type ExamDraft } from "@/data/exam";
import { useStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";

export interface ExamDraftState {
  draft: ExamDraft;
  /** Applies a change and saves it in this browser. */
  change: (fn: (draft: ExamDraft) => ExamDraft) => void;
  /** Forgets every change: the sample exam comes back. */
  discard: () => void;
  /** Whether the teacher has changed anything. */
  edited: boolean;
}

/** The exam being set up, kept in localStorage (STORE_KEYS.exam) so it survives reloads. */
export function useExamDraft(): ExamDraftState {
  const [stored, setStored, discard] = useStore<unknown>(STORE_KEYS.exam, null);
  const edited = isExamDraft(stored);
  const draft = edited ? stored : SAMPLE_EXAM;

  const change = useCallback(
    (fn: (draft: ExamDraft) => ExamDraft) =>
      setStored((prev: unknown) => ({ ...fn(isExamDraft(prev) ? prev : SAMPLE_EXAM), savedAt: new Date().toISOString() })),
    [setStored],
  );

  return { draft, change, discard, edited };
}
