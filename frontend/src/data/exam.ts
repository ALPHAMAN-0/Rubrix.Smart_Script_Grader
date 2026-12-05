// Screen-only data for 03 Create Exam & Rubric, 03b Exam Details and 03c Review & Release.
// The exam being edited is kept in the browser under STORE_KEYS.exam (shape: ExamDraft).
// Shared numbers come from ./demo and ./exam-content.
import type { AnswerLanguage as MatchLanguage, TryOptions, TryPoint } from "@/lib/try-rubric";
import { sumBy } from "@/lib/marks";
import { annualExam } from "./demo";
import { examQuestions } from "./exam-content";

/* ----------------------------------------------------------------------------
 * Setup steps
 * ------------------------------------------------------------------------- */

export type StepState = "done" | "current" | "todo";
export type StepId = "details" | "questions" | "upload" | "release";

export const examSetupSteps: readonly { id: StepId; label: string; href: string }[] = [
  { id: "details", label: "Exam details", href: "/teacher/exams/new/details/" },
  { id: "questions", label: "Questions & rubric", href: "/teacher/exams/new/" },
  { id: "upload", label: "Upload scripts", href: "/teacher/upload/" },
  { id: "release", label: "Review & release", href: "/teacher/exams/release/" },
];

/** Steps before the current one are done; the ones after it are still to do. */
export function stepStates(current: StepId): StepState[] {
  const at = examSetupSteps.findIndex((s) => s.id === current);
  return examSetupSteps.map((_, i) => (i < at ? "done" : i === at ? "current" : "todo"));
}

/* ----------------------------------------------------------------------------
 * Editor options
 * ------------------------------------------------------------------------- */

/** The design's save note, shown until the teacher changes something. */
export const savedNote = "Saved 2 min ago";

const timeFormat = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

/** "Saved at 09:05" once the teacher has changed something. */
export function savedLabel(savedAt: string | null): string {
  const when = savedAt ? new Date(savedAt) : null;
  return when && !Number.isNaN(when.getTime()) ? `Saved at ${timeFormat.format(when)}` : savedNote;
}

/** The question the editor opens on: the one the design shows. */
export const defaultQuestionId = "q3";

export const answerLanguages = ["Bangla or English", "Bangla only", "English only"] as const;
export type AnswerLanguage = (typeof answerLanguages)[number];

const MATCH_LANGUAGE: Record<AnswerLanguage, MatchLanguage> = {
  "Bangla or English": "any",
  "Bangla only": "bn",
  "English only": "en",
};

export type RuleId = "half-marks" | "both-languages" | "spelling" | "short-answers";

export interface MarkingRule {
  id: RuleId;
  label: string;
  on: boolean;
}

/** The design's four switches. "Both languages" is the same choice as "Students may answer in". */
export const markingRules: MarkingRule[] = [
  { id: "half-marks", label: "Allow half marks", on: true },
  { id: "both-languages", label: "Accept answers in Bangla or English", on: true },
  { id: "spelling", label: "Don't take marks off for spelling", on: true },
  { id: "short-answers", label: "Flag very short answers that get full marks", on: false },
];

/** Answers Rubrix is less sure about than this go to the teacher. */
export const reviewThreshold = 80;

/** The design's sample answer for question 3: it gets 2.5 of 5 (points 2, 0.5 and 0). */
export const tryAnswer = "বস্তুর ভরবেগের পরিবর্তনের হার প্রযুক্ত বলের সমানুপাতিক। F = ma।";

/* ----------------------------------------------------------------------------
 * The exam draft (STORE_KEYS.exam)
 * ------------------------------------------------------------------------- */

export interface DraftPoint {
  id: string;
  title: string;
  /** The words to look for, as typed: separated by commas. */
  words: string;
  marks: number;
  /** Full marks need every word; some of them give half marks. */
  needsAll: boolean;
}

export interface QuestionRules {
  halfMarks: boolean;
  spelling: boolean;
  flagShort: boolean;
}

export interface DraftQuestion {
  id: string;
  title: string;
  /** The analytics topic, or null for a question the teacher added. */
  topic: string | null;
  marks: number;
  language: AnswerLanguage;
  question: string;
  modelAnswer: string;
  points: DraftPoint[];
  rules: QuestionRules;
  threshold: number;
  /** The answer typed into "Try your rubric before the exam". */
  tryAnswer: string;
}

export interface ExamDetails {
  name: string;
  subject: string;
  classLabel: string;
  section: string;
  /** yyyy-mm-dd */
  date: string;
  /** hh:mm, 24-hour */
  startTime: string;
  /** Time allowed, in minutes. */
  duration: number;
  fullMarks: number;
  passMark: number;
}

export interface ExamDraft {
  version: 1;
  details: ExamDetails;
  questions: DraftQuestion[];
  /** Feeds the ids of added questions and points. */
  nextId: number;
  /** When the teacher last changed something (ISO time), or null for the untouched sample. */
  savedAt: string | null;
}

const DEFAULT_RULES: QuestionRules = { halfMarks: true, spelling: true, flagShort: false };

/** Points whose words are separate ideas: Q2 reads three values, Q3 wants F = ma and its unit, Q5 the four types. */
const NEEDS_EVERY_WORD: Record<number, number[]> = { 2: [2], 3: [2], 5: [2] };

export const SAMPLE_EXAM: ExamDraft = {
  version: 1,
  details: {
    name: annualExam.name,
    subject: annualExam.subject,
    classLabel: annualExam.classLabel,
    section: annualExam.section,
    date: "2026-11-26",
    startTime: "10:00",
    duration: 90,
    fullMarks: annualExam.fullMarks,
    passMark: annualExam.passMark,
  },
  questions: examQuestions.map((q) => ({
    id: `q${q.number}`,
    title: q.title,
    topic: q.topicId,
    marks: q.marks,
    language: "Bangla or English",
    question: q.questionBn,
    modelAnswer: q.modelAnswerBn,
    points: q.rubric.map((p) => ({
      id: `q${q.number}-p${p.id}`,
      title: p.title,
      words: p.acceptWords.join(", "),
      marks: p.max,
      needsAll: NEEDS_EVERY_WORD[q.number]?.includes(p.id) ?? false,
    })),
    rules: DEFAULT_RULES,
    threshold: reviewThreshold,
    tryAnswer: q.number === 3 ? tryAnswer : "",
  })),
  nextId: 1,
  savedAt: null,
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isPoint = (value: unknown): boolean =>
  isRecord(value) && typeof value.id === "string" && typeof value.words === "string" && typeof value.marks === "number";

const isQuestion = (value: unknown): boolean =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.title === "string" &&
  typeof value.marks === "number" &&
  typeof value.question === "string" &&
  isRecord(value.rules) &&
  Array.isArray(value.points) &&
  value.points.every(isPoint);

/** Whether a saved value is an exam this version of the editor can open. */
export function isExamDraft(value: unknown): value is ExamDraft {
  if (!isRecord(value) || value.version !== 1 || !isRecord(value.details)) return false;
  const { details, questions } = value;
  return (
    typeof details.fullMarks === "number" &&
    typeof details.passMark === "number" &&
    typeof details.name === "string" &&
    Array.isArray(questions) &&
    questions.length > 0 &&
    questions.every(isQuestion)
  );
}

/* ----------------------------------------------------------------------------
 * Changes (pure: each returns a new draft)
 * ------------------------------------------------------------------------- */

const blankPoint = (id: string, marks: number): DraftPoint => ({ id, title: "", words: "", marks, needsAll: false });

export function addQuestion(draft: ExamDraft): ExamDraft {
  const n = draft.nextId;
  const question: DraftQuestion = {
    id: `new-${n}`,
    title: "",
    topic: null,
    marks: 1,
    language: "Bangla or English",
    question: "",
    modelAnswer: "",
    points: [blankPoint(`new-p${n + 1}`, 1)],
    rules: DEFAULT_RULES,
    threshold: reviewThreshold,
    tryAnswer: "",
  };
  return { ...draft, questions: [...draft.questions, question], nextId: n + 2 };
}

export function removeQuestion(draft: ExamDraft, id: string): ExamDraft {
  return { ...draft, questions: draft.questions.filter((q) => q.id !== id) };
}

/** Moves a question one place up (-1) or down (+1); at either end nothing changes. */
export function moveQuestion(draft: ExamDraft, id: string, by: -1 | 1): ExamDraft {
  const from = draft.questions.findIndex((q) => q.id === id);
  const to = from + by;
  if (from < 0 || to < 0 || to >= draft.questions.length) return draft;
  const questions = [...draft.questions];
  [questions[from], questions[to]] = [questions[to], questions[from]];
  return { ...draft, questions };
}

export function updateQuestion(draft: ExamDraft, id: string, change: Partial<DraftQuestion>): ExamDraft {
  return { ...draft, questions: draft.questions.map((q) => (q.id === id ? { ...q, ...change } : q)) };
}

const withPoints = (draft: ExamDraft, id: string, fn: (points: DraftPoint[]) => DraftPoint[]): ExamDraft => ({
  ...draft,
  questions: draft.questions.map((q) => (q.id === id ? { ...q, points: fn(q.points) } : q)),
});

export function addPoint(draft: ExamDraft, questionId: string): ExamDraft {
  const point = blankPoint(`new-p${draft.nextId}`, 0);
  return { ...withPoints(draft, questionId, (points) => [...points, point]), nextId: draft.nextId + 1 };
}

export function updatePoint(draft: ExamDraft, questionId: string, pointId: string, change: Partial<DraftPoint>): ExamDraft {
  return withPoints(draft, questionId, (points) => points.map((p) => (p.id === pointId ? { ...p, ...change } : p)));
}

export function removePoint(draft: ExamDraft, questionId: string, pointId: string): ExamDraft {
  return withPoints(draft, questionId, (points) => points.filter((p) => p.id !== pointId));
}

export function updateDetails(draft: ExamDraft, change: Partial<ExamDetails>): ExamDraft {
  return { ...draft, details: { ...draft.details, ...change } };
}

/* ----------------------------------------------------------------------------
 * Reading the draft
 * ------------------------------------------------------------------------- */

/** The marks of every question together ("30 of 30 marks set"). */
export function marksSet(draft: ExamDraft): number {
  return sumBy(draft.questions, (q) => q.marks);
}

/** The marks of a question's rubric points together ("5 of 5 marks split"). */
export function pointsSplit(question: DraftQuestion): number {
  return sumBy(question.points, (p) => p.marks);
}

export function splitWords(words: string): string[] {
  return words
    .split(",")
    .map((w) => w.trim())
    .filter(Boolean);
}

export function tryPointsOf(question: DraftQuestion): TryPoint[] {
  return question.points.map((p) => ({ acceptWords: splitWords(p.words), marks: p.marks, needsAll: p.needsAll }));
}

export function tryOptionsOf(question: DraftQuestion): TryOptions {
  return {
    allowHalf: question.rules.halfMarks,
    forgiveSpelling: question.rules.spelling,
    flagShort: question.rules.flagShort,
    language: MATCH_LANGUAGE[question.language],
    modelAnswer: question.modelAnswer,
  };
}

/** "Annual exam · Physics, Class 9" */
export function examTitle(details: ExamDetails): string {
  return `${details.name.trim() || "Untitled exam"} · ${details.subject}, ${details.classLabel}`;
}

/** `?q=3` → position 2; anything that is not a question on the paper → null. */
export function questionFromQuery(value: string | null, count: number): number | null {
  const n = Number(value);
  return value !== null && Number.isInteger(n) && n >= 1 && n <= count ? n - 1 : null;
}

/* ----------------------------------------------------------------------------
 * Exam details options
 * ------------------------------------------------------------------------- */

export const subjectOptions = ["Physics", "Chemistry", "Biology", "Higher Math", "General Math", "ICT"] as const;
export const classOptions = ["Class 6", "Class 7", "Class 8", "Class 9", "Class 10"] as const;
export const sectionOptions = ["A", "B", "C"] as const;
export const durationOptions = [30, 45, 60, 90, 120, 150, 180] as const;

/** Students in each section of Class 9 (the demo school). */
export const sectionStudents: Record<string, number> = { A: 40, B: annualExam.scripts };

const dateFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

/** "2026-11-26" → "Thursday, 26 November 2026" */
export function examDateLabel(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return "No date set";
  const [, y, m, d] = match.map(Number);
  const parts = Object.fromEntries(dateFormat.formatToParts(new Date(y, m - 1, d)).map((p) => [p.type, p.value]));
  return `${parts.weekday}, ${parts.day} ${parts.month} ${parts.year}`;
}

/** 90 → "1 hour 30 minutes" */
export function durationLabel(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const h = hours === 0 ? "" : hours === 1 ? "1 hour" : `${hours} hours`;
  const m = rest === 0 ? "" : `${rest} minutes`;
  return [h, m].filter(Boolean).join(" ");
}
