"use client";

import { useCallback, useEffect, useState } from "react";
import { MARK_STEP_MS } from "@/data/upload";

export type RunStatus = "running" | "done" | "stopped";

export interface MarkingRun {
  /** The scripts in this run, in the order Rubrix marks them. */
  ids: string[];
  /** How many of them are marked so far. */
  done: number;
  status: RunStatus;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

/**
 * A simulated marking run: one script every MARK_STEP_MS, in this browser.
 * With reduced motion it finishes at once. Scripts marked before a cancel stay marked.
 */
export function useMarkingRun(onMark: (ids: readonly string[]) => void) {
  const [run, setRun] = useState<MarkingRun | null>(null);

  useEffect(() => {
    if (run?.status !== "running") return;
    const timer = setTimeout(() => {
      onMark([run.ids[run.done]]);
      const done = run.done + 1;
      setRun({ ...run, done, status: done >= run.ids.length ? "done" : "running" });
    }, MARK_STEP_MS);
    return () => clearTimeout(timer);
  }, [run, onMark]);

  const start = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return;
      if (prefersReducedMotion()) {
        onMark(ids);
        setRun({ ids, done: ids.length, status: "done" });
      } else {
        setRun({ ids, done: 0, status: "running" });
      }
    },
    [onMark],
  );

  const cancel = useCallback(() => setRun((current) => (current?.status === "running" ? { ...current, status: "stopped" } : current)), []);
  const dismiss = useCallback(() => setRun(null), []);

  return { run, start, cancel, dismiss };
}
