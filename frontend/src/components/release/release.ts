// What "Review & release" reads from the demo store. Counts follow the dashboard
// (src/data/dashboard.ts) so every screen agrees on how many scripts are approved.
import { annualExam, dashboardPipeline } from "@/data/demo";
import { practiceSets, savedSet } from "@/data/practice-sets";
import { formatDayDate } from "@/lib/dates";

/** Scripts Rubrix has marked so far (the rest are still being marked). */
export const markedScripts = dashboardPipeline.find((s) => s.key === "marked")?.count ?? annualExam.scripts;

/** STORE_KEYS.release: `{ released, releasedAt, count }`. Older or partial values still read. */
export interface ReleaseState {
  released: boolean;
  releasedAt: string | null;
  /** How many students got their results, or null when it was not saved. */
  count: number | null;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export function readRelease(value: unknown): ReleaseState {
  if (!isRecord(value) || value.released !== true) return { released: false, releasedAt: null, count: null };
  return {
    released: true,
    releasedAt: typeof value.releasedAt === "string" ? value.releasedAt : null,
    count: typeof value.count === "number" ? value.count : null,
  };
}

/** Practice sets the teacher approved or sent (STORE_KEYS.practiceSets), out of all of them. */
export function practiceReady(state: unknown): { ready: number; total: number } {
  const ready = practiceSets.filter((set) => savedSet(state, set.id).status !== "draft").length;
  return { ready, total: practiceSets.length };
}

const timeFormat = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

/** "Released at 15:05 on Friday, 4 December." */
export function releasedWhen(releasedAt: string | null): string {
  const when = releasedAt ? new Date(releasedAt) : null;
  if (!when || Number.isNaN(when.getTime())) return "Released.";
  return `Released at ${timeFormat.format(when)} on ${formatDayDate(when)}.`;
}
