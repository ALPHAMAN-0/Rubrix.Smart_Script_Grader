// Screen-only data for "05 Script Review" and its states (05b to 05e in the design).
// Shared numbers come from ./demo, ./exam-content and the Section B roster.
import { annualExam, dashboardPipeline, nusrat } from "./demo";
import { defaultMarks, examQuestion, examQuestions, scriptTotal } from "./exam-content";
import { annualScore, needsSupport, roster } from "./students";

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

const stage = (key: (typeof dashboardPipeline)[number]["key"]) => dashboardPipeline.find((s) => s.key === key)?.count ?? 0;

/** Where Nusrat's script sits in the Section B batch. */
export const reviewBatch = {
  scriptNumber: nusrat.scriptNumber,
  scripts: annualExam.scripts,
  approved: stage("approved"),
} as const;

/** Scripts approved in the batch: Nusrat's counts once all six of her answers are approved. */
export const scriptsApproved = (nusratDone: boolean) => reviewBatch.approved + (nusratDone ? 1 : 0);

/** Nusrat's script has four scanned pages. */
export const scriptPages = Array.from({ length: nusrat.pages }, (_, i) => i + 1);

/** Zoom steps for the script viewer, in percent. */
export const zoomSteps = [75, 100, 125, 150] as const;

export type CleanupIcon = "crop" | "sun" | "scan" | "warn";

/** What Rubrix did to the phone photo before reading it, with the open answer's reading. */
export function cleanupStepsFor(question: number): { icon: CleanupIcon; label: string }[] {
  const q = examQuestion(question);
  return [
    { icon: "crop", label: "Straightened 3°" },
    { icon: "sun", label: "Shadow removed" },
    { icon: "scan", label: `Handwriting read · ${q.handwritingConfidence}% sure` },
    ...(q.doubtfulWord ? [{ icon: "warn" as const, label: "1 word to check" }] : []),
  ];
}

/**
 * Round 1's measured ring around question 3's doubtful word, "ভরবেগের", in the sheet's design
 * pixels (560 wide). The screen now uses doubtfulWordBox(q) from ./script-pages, whose tests
 * check it against this measurement.
 */
export const doubtfulWordBox = { left: 116, top: 100, width: 86, height: 40 } as const;

/** Reads `?q=5`: a question of this paper, or null. */
export function parseQuestion(value: string | null): number | null {
  if (!value || !/^\d+$/.test(value)) return null;
  const n = Number(value);
  return examQuestions.some((q) => q.number === n) ? n : null;
}

/** The next question after `from` that is not approved yet, wrapping round to question 1; null when all are. */
export function nextUnapproved(from: number, approved: readonly number[]): number | null {
  const numbers = examQuestions.map((q) => q.number);
  const start = numbers.indexOf(from);
  for (let step = 1; step <= numbers.length; step++) {
    const n = numbers[(start + step) % numbers.length];
    if (!approved.includes(n)) return n;
  }
  return null;
}

// ---------------------------------------------------------------------------
// The saved review (STORE_KEYS.review) and the teacher's feedback edits.

/** STORE_KEYS.review: Nusrat's live marks by question, the approved questions and the flag. */
export interface ReviewState {
  marks: Record<number, number[]>;
  approved: number[];
  flagged: boolean;
  flagReason?: string;
}

/** Rubrix's suggested marks, with questions 1 and 2 approved before this session (as in the design). */
export const initialReview: ReviewState = {
  marks: {},
  approved: examQuestions.filter((q) => q.state === "approved").map((q) => q.number),
  flagged: false,
};

/** Whatever is saved, as a review that fits this paper: unknown questions and impossible marks are dropped. */
export function normalizeReview(value: unknown): ReviewState {
  if (!isRecord(value)) return initialReview;
  const marks: Record<number, number[]> = {};
  if (isRecord(value.marks)) {
    for (const q of examQuestions) {
      const m = value.marks[q.number];
      const fits =
        Array.isArray(m) &&
        m.length === q.rubric.length &&
        m.every((v, i) => typeof v === "number" && v >= 0 && v <= q.rubric[i].max);
      if (fits) marks[q.number] = m as number[];
    }
  }
  const saved = Array.isArray(value.approved) ? value.approved : initialReview.approved;
  const approved = examQuestions.map((q) => q.number).filter((n) => saved.includes(n));
  const flagged = value.flagged === true;
  const reason = flagged && typeof value.flagReason === "string" && value.flagReason.trim() ? value.flagReason : undefined;
  return reason ? { marks, approved, flagged, flagReason: reason } : { marks, approved, flagged };
}

/** The teacher's edits to the drafted feedback: by question, then language. Kept in this browser only. */
export const REVIEW_FEEDBACK_KEY = "rubrix:review:feedback";

export type FeedbackLanguage = "bn" | "en";
export type FeedbackEdits = Record<number, Partial<Record<FeedbackLanguage, string>>>;

export function normalizeFeedback(value: unknown): FeedbackEdits {
  const edits: FeedbackEdits = {};
  if (!isRecord(value)) return edits;
  for (const q of examQuestions) {
    const entry = value[q.number];
    if (!isRecord(entry)) continue;
    const kept: Partial<Record<FeedbackLanguage, string>> = {};
    for (const lang of ["bn", "en"] as const) if (typeof entry[lang] === "string") kept[lang] = entry[lang];
    if (Object.keys(kept).length > 0) edits[q.number] = kept;
  }
  return edits;
}

// ---------------------------------------------------------------------------
// Flagging the script ("05e Flag Script").

export const FLAG_REASONS = [
  { label: "Blurry page", hint: "A page is too blurry to read." },
  { label: "Wrong roll number", hint: "This script belongs to another student." },
  { label: "Needs a second marker", hint: "Ask another teacher to check the marks." },
  { label: "Other", hint: "Say what is wrong in your own words." },
] as const;

export const OTHER_REASON = "Other";

// ---------------------------------------------------------------------------
// The review queue ("05c Review Queue"): the scripts Rubrix marked that wait for the teacher.

export interface QueueScript {
  scriptNumber: number;
  roll: number;
  name: string;
  initials: string;
  /** Rubrix's suggested total out of 30. */
  suggested: number;
  /** Words Rubrix could not read for sure. */
  wordsToCheck: number;
  /** Suggested total below half marks. */
  belowHalf: boolean;
  /** Only Nusrat's pages are drawn in this demo. */
  demo: boolean;
}

/** Scripts waiting: marked by Rubrix but not yet approved. */
const WAITING = stage("marked") - stage("approved");

/** Other scripts with handwriting Rubrix wants checked (Sadia's Q5 is on the dashboard), by roll. */
const WORDS_TO_CHECK: Record<number, number> = { 20: 1, 23: 1 };

const nusratEntry: QueueScript = {
  scriptNumber: nusrat.scriptNumber,
  roll: nusrat.roll,
  name: nusrat.name,
  initials: "NJ",
  suggested: scriptTotal(defaultMarks),
  wordsToCheck: examQuestions.filter((q) => q.doubtfulWord).length,
  belowHalf: false,
  demo: true,
};

/** Nusrat first, then the next Section B scripts in batch order (one script per roll after hers). */
export const reviewQueue: QueueScript[] = [
  nusratEntry,
  ...roster
    .filter((s) => s.roll > nusrat.roll)
    .slice(0, WAITING - 1)
    .map((s, i) => ({
      scriptNumber: nusrat.scriptNumber + 1 + i,
      roll: s.roll,
      name: s.name,
      initials: s.initials,
      suggested: annualScore(s),
      wordsToCheck: WORDS_TO_CHECK[s.roll] ?? 0,
      belowHalf: needsSupport(s),
      demo: false,
    })),
];
