"use client";

import { useCallback, useMemo } from "react";
import {
  REVIEW_FEEDBACK_KEY,
  normalizeFeedback,
  normalizeReview,
  type FeedbackLanguage,
  type ReviewState,
} from "@/data/review";
import { useStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";

/**
 * Nusrat's review as saved in this browser (STORE_KEYS.review): live marks,
 * approved questions and the flag. The dashboard reads `approved` from the same key.
 */
export function useReview() {
  const [raw, setRaw] = useStore<unknown>(STORE_KEYS.review, null);
  const review = useMemo(() => normalizeReview(raw), [raw]);

  const update = useCallback(
    (change: (review: ReviewState) => ReviewState) => setRaw((prev: unknown) => change(normalizeReview(prev))),
    [setRaw],
  );

  const setMarks = useCallback(
    (question: number, marks: number[]) =>
      update((r) => ({ ...r, marks: { ...r.marks, [question]: marks }, approved: r.approved.filter((n) => n !== question) })),
    [update],
  );

  const approve = useCallback(
    (question: number) => update((r) => (r.approved.includes(question) ? r : normalizeReview({ ...r, approved: [...r.approved, question] }))),
    [update],
  );

  const reopen = useCallback((question: number) => update((r) => ({ ...r, approved: r.approved.filter((n) => n !== question) })), [update]);

  const setFlag = useCallback(
    (reason: string | null) =>
      update((r) => {
        const rest = { marks: r.marks, approved: r.approved };
        return reason ? { ...rest, flagged: true, flagReason: reason } : { ...rest, flagged: false };
      }),
    [update],
  );

  return { review, setMarks, approve, reopen, setFlag };
}

/** The teacher's edits to the drafted feedback, per question and language. */
export function useFeedbackEdits() {
  const [raw, setRaw] = useStore<unknown>(REVIEW_FEEDBACK_KEY, null);
  const edits = useMemo(() => normalizeFeedback(raw), [raw]);

  const setEdit = useCallback(
    (question: number, lang: FeedbackLanguage, text: string | null) =>
      setRaw((prev: unknown) => {
        const all = normalizeFeedback(prev);
        const entry = { ...all[question] };
        if (text === null) delete entry[lang];
        else entry[lang] = text;
        if (Object.keys(entry).length > 0) all[question] = entry;
        else delete all[question];
        return all;
      }),
    [setRaw],
  );

  return { edits, setEdit };
}
