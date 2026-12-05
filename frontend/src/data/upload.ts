// Screen-only data for "04 Upload Scripts". Shared numbers come from ./demo.
import { annualExam, sectionA, uploadBatch, type UploadedScript } from "./demo";

export const uploadCrumb = `${annualExam.name} · ${annualExam.subject} · ${sectionA.label}`;

export const BATCH_PAGE_SIZE = 8;

/** "Roll 01"; the unmatched script has none. */
export function formatRoll(roll: number | null): string {
  return roll === null ? "No roll number found" : `Roll ${String(roll).padStart(2, "0")}`;
}

/** Name or roll: "tasnim", "12", "Roll 03" and "roll 3" all find their student. */
export function matchesQuery(script: Pick<UploadedScript, "name" | "roll">, query: string): boolean {
  const q = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (!q) return true;
  const digits = q.replace(/^roll\s*/, "");
  if (/^\d+$/.test(digits)) return script.roll === Number(digits);
  return script.name.toLowerCase().includes(q) || formatRoll(script.roll).toLowerCase().includes(q);
}

/** What the file picker and the dropzone take. */
export const ACCEPTED_EXTENSIONS = [".pdf", ".jpg", ".jpeg", ".png"] as const;
export const MAX_FILE_MB = 40;

export type FileCheck = { ok: true } | { ok: false; reason: string };

export function checkFile(file: Pick<File, "name" | "size">): FileCheck {
  const name = file.name.toLowerCase();
  if (!ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext))) {
    return { ok: false, reason: `${file.name} is not a PDF, JPG or PNG.` };
  }
  if (file.size > MAX_FILE_MB * 1024 * 1024) {
    return { ok: false, reason: `${file.name} is over ${MAX_FILE_MB} MB.` };
  }
  return { ok: true };
}

/** 840 B, 820 KB, 2.4 MB */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const jannatul = uploadBatch.find((script) => script.name === "Jannatul Ferdous")!;

/** The page shown before and after clean-up. */
export const cleanupPreview = {
  subtitle: `${jannatul.name} · ${formatRoll(jannatul.roll)} · page 2`,
  steps: ["Straightened by 5°", "Lamp shadow removed", "Faint ink made darker", `Stack split into ${jannatul.pages} pages`],
} as const;

export const phoneTips = [
  { icon: "sun", text: "Daylight is fine, shadows are removed" },
  { icon: "crop", text: "Tilted pages are straightened" },
  { icon: "layers", text: "Photos are grouped by roll number" },
] as const;

/* ------------------------------------------------------------------------ */
/* Round 2: the batch the teacher works on, saved in this browser only.      */
/* ------------------------------------------------------------------------ */

export interface RosterStudent {
  name: string;
  roll: number;
}

/** Section A students who have not handed in a script yet (rolls 19 to 40). */
export const missingStudents: RosterStudent[] = [
  "Sumaiya Binte Alam",
  "Ishrat Nawar",
  "Pritom Debnath",
  "Oishee Talukder",
  "Rifat Shikder",
  "Tahiya Rahim",
  "Fardin Arefin",
  "Mehjabin Rumi",
  "Joy Chakma",
  "Nafisa Tarannum",
  "Sajid Hasnat",
  "Orpita Ghosh",
  "Mahir Tazwar",
  "Rubaiya Khanam",
  "Emon Gomes",
  "Tasfia Noor",
  "Ashik Rayhan",
  "Srabonti Paul",
  "Ahnaf Zaman",
  "Sabiha Momin",
  "Tanim Ashraf",
  "Puja Chakraborty",
].map((name, i) => ({ name, roll: 19 + i }));

/** All 40 students of Class 9, Section A, by roll. */
export const sectionARoster: RosterStudent[] = [
  ...uploadBatch.flatMap((script) => (script.roll === null ? [] : [{ name: script.name, roll: script.roll }])),
  ...missingStudents,
].sort((a, b) => a.roll - b.roll);

const studentByRoll = new Map(sectionARoster.map((student) => [student.roll, student]));

/** A file the teacher added from the dropzone. Only its name and size are kept. */
export interface AddedScript {
  id: string;
  fileName: string;
  size: number;
  /** When it was added (ms since 1970): its stage follows from the time since. */
  addedAt: number;
}

/** What the teacher did to this batch. Saved under STORE_KEYS.uploads. */
export interface UploadsState {
  /** Roll → when a clearer photo was asked for (ISO time). */
  requested: Record<string, string>;
  /** Script id → the roll the teacher matched it to. */
  matched: Record<string, number>;
  /** Files added from the dropzone, newest first. */
  added: AddedScript[];
  /** Ids of the scripts Rubrix has marked. */
  marked: string[];
}

export const EMPTY_UPLOADS: UploadsState = { requested: {}, matched: {}, added: [], marked: [] };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function pick<T>(record: unknown, keep: (value: unknown) => value is T): Record<string, T> {
  if (!isRecord(record)) return {};
  return Object.fromEntries(Object.entries(record).filter(([, value]) => keep(value))) as Record<string, T>;
}

const isString = (value: unknown): value is string => typeof value === "string";
const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

function isAdded(value: unknown): value is AddedScript {
  return isRecord(value) && isString(value.id) && isString(value.fileName) && isNumber(value.size) && isNumber(value.addedAt);
}

/** Saved state from an older version (or edited by hand) never breaks the screen. */
export function normalizeUploads(value: unknown): UploadsState {
  if (!isRecord(value)) return EMPTY_UPLOADS;
  return {
    requested: pick(value.requested, isString),
    matched: pick(value.matched, isNumber),
    added: Array.isArray(value.added) ? value.added.filter(isAdded) : [],
    marked: Array.isArray(value.marked) ? value.marked.filter(isString) : [],
  };
}

/** How long the simulated clean-up and handwriting reading take for an added file. */
export const CLEANING_MS = 2000;
export const READING_MS = 2500;
/** How long the simulated marking run spends on each script. */
export const MARK_STEP_MS = 300;

type AddedStage = "cleaning" | "reading" | "ready";

function addedStage(elapsed: number): AddedStage {
  if (elapsed < CLEANING_MS) return "cleaning";
  if (elapsed < CLEANING_MS + READING_MS) return "reading";
  return "ready";
}

/** Milliseconds until the next added file changes stage; null once all are ready. */
export function nextStageIn(state: UploadsState, now: number): number | null {
  const waits = state.added.flatMap((file) => {
    const elapsed = now - file.addedAt;
    return [CLEANING_MS, CLEANING_MS + READING_MS].filter((edge) => edge > elapsed).map((edge) => edge - elapsed).slice(0, 1);
  });
  return waits.length > 0 ? Math.min(...waits) : null;
}

export type BatchGroup = "ready" | "progress" | "attention" | "marked";

/** One row of "This batch". */
export interface BatchRow {
  id: string;
  kind: "student" | "unmatched" | "added";
  name: string;
  roll: number | null;
  pages: number;
  cleanup: string;
  read: string;
  status: string;
  group: BatchGroup;
  /** The teacher matched this script to its student. */
  matchedByYou: boolean;
  /** Too blurry to read: the teacher can ask for a clearer photo. */
  needsPhoto: boolean;
  /** When a clearer photo was asked for (ISO time). */
  requestedAt: string | null;
  /** No student yet: the teacher can match it. */
  canMatch: boolean;
}

/** "roll-9" for a named script; the one without a roll is "unmatched". */
const idOf = (script: UploadedScript) => (script.roll === null ? "unmatched" : `roll-${script.roll}`);

const READY = { status: "Ready to mark", group: "ready" } as const;

/** A steady "how sure" figure per file name, so a reload shows the same number. */
function sureFor(fileName: string): string {
  const sum = [...fileName].reduce((total, char) => total + char.charCodeAt(0), 0);
  return `${88 + (sum % 9)}% sure`;
}

function fromDemo(script: UploadedScript, state: UploadsState): BatchRow {
  const id = idOf(script);
  const matchedRoll = state.matched[id];
  const match = matchedRoll === undefined ? undefined : studentByRoll.get(matchedRoll);
  const blurry = script.group === "attention" && script.roll !== null;
  const requestedAt = blurry ? (state.requested[String(script.roll)] ?? null) : null;
  const row: BatchRow = {
    id,
    kind: script.roll === null ? "unmatched" : "student",
    name: match?.name ?? script.name,
    roll: match?.roll ?? script.roll,
    pages: script.pages,
    cleanup: script.cleanup,
    read: script.read,
    status: script.status,
    group: script.group,
    matchedByYou: match !== undefined,
    needsPhoto: blurry,
    requestedAt,
    canMatch: script.roll === null && match === undefined,
  };
  if (requestedAt) row.status = "Photo requested";
  if (match) Object.assign(row, READY);
  return row;
}

function fromFile(file: AddedScript, state: UploadsState, now: number): BatchRow {
  const stage = addedStage(now - file.addedAt);
  const matchedRoll = state.matched[file.id];
  const match = matchedRoll === undefined ? undefined : studentByRoll.get(matchedRoll);
  const isPdf = file.fileName.toLowerCase().endsWith(".pdf");
  const row: BatchRow = {
    id: file.id,
    kind: "added",
    name: match?.name ?? `New script · ${file.fileName}`,
    roll: match?.roll ?? null,
    pages: isPdf ? 4 : 1,
    cleanup: stage === "cleaning" ? "Cleaning" : "Done",
    read: stage === "ready" ? sureFor(file.fileName) : stage === "reading" ? "Reading" : "—",
    status: stage === "cleaning" ? "Cleaning" : "Reading handwriting",
    group: "progress",
    matchedByYou: match !== undefined,
    needsPhoto: false,
    requestedAt: null,
    canMatch: match === undefined,
  };
  if (stage === "ready") Object.assign(row, READY);
  return row;
}

/** Every script in the batch as the teacher sees it now: added files first, then the demo batch. */
export function buildBatch(state: UploadsState, now: number): BatchRow[] {
  const marked = new Set(state.marked);
  return [...state.added.map((file) => fromFile(file, state, now)), ...uploadBatch.map((script) => fromDemo(script, state))].map(
    (row) => (row.group === "ready" && marked.has(row.id) ? { ...row, status: "Marked", group: "marked" } : row),
  );
}

export interface BatchSummary {
  ready: number;
  progress: number;
  attention: number;
  marked: number;
  /** Scripts that belong to a named student. */
  students: number;
  scripts: number;
}

export function batchSummary(rows: readonly BatchRow[]): BatchSummary {
  const count = (group: BatchGroup) => rows.filter((row) => row.group === group).length;
  return {
    ready: count("ready"),
    progress: count("progress"),
    attention: count("attention"),
    marked: count("marked"),
    students: rows.filter((row) => row.roll !== null).length,
    scripts: rows.length,
  };
}

/** Section A students with no script in the batch: the ones a script can be matched to. */
export function studentsWithoutScript(rows: readonly BatchRow[]): RosterStudent[] {
  const taken = new Set(rows.map((row) => row.roll));
  return sectionARoster.filter((student) => !taken.has(student.roll));
}

/** "2:41 pm" */
export function formatClock(date: Date): string {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours % 12 || 12}:${minutes} ${hours < 12 ? "am" : "pm"}`;
}
