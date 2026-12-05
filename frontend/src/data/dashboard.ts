// Screen-only data for "02 Teacher Dashboard". Shared numbers come from ./demo.
import { annualExam, dashboardPipeline, nusrat, nusratAnswers, topics, uploadBatch, type ExamStage, type TeacherExam } from "./demo";
import { examQuestion } from "./exam-content";
import { formatClock, normalizeUploads } from "./upload";

/**
 * The demo's "now": Friday 4 December 2026, 2:30 pm. The page is prerendered at
 * build time, so it never reads the real clock (that would not match on hydration).
 */
export const DEMO_NOW = new Date(2026, 11, 4, 14, 30);

export type PipelineKey = (typeof dashboardPipeline)[number]["key"];

export function stageCount(key: PipelineKey): number {
  return dashboardPipeline.find((stage) => stage.key === key)!.count;
}

/** Marked scripts with handwriting Rubrix wants checked first. */
export const handwritingToCheck = 3;

export const examHeading = `${annualExam.name} · ${annualExam.subject} · ${annualExam.classLabel}, Section ${annualExam.section}`;

/** "Class 9B" */
export const classShort = `${annualExam.classLabel}${annualExam.section}`;

/** Words Rubrix is unsure of on the next script (question 3's doubtful word). */
export const nextUpWordsToCheck = 1;

export type ExamFilter = "all" | "progress" | "released";

export const EXAM_FILTERS: readonly { value: ExamFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "progress", label: "In progress" },
  { value: "released", label: "Released" },
];

const IN_PROGRESS: readonly ExamStage[] = ["review", "reading", "draft"];

export function filterExams(exams: readonly TeacherExam[], filter: ExamFilter): TeacherExam[] {
  if (filter === "progress") return exams.filter((exam) => IN_PROGRESS.includes(exam.stage));
  if (filter === "released") return exams.filter((exam) => exam.stage === "released");
  return [...exams];
}

export type NeedKind = "blurry" | "handwriting" | "noRoll";

export interface NeedItem {
  kind: NeedKind;
  who: string;
  what: string;
  action: string;
  href: string;
}

const rollLabel = (roll: number) => `Roll ${String(roll).padStart(2, "0")}`;
/** Only Nusrat's pages are in the demo, so the handwriting check points at her unsure word in Q5. */
const q5Doubt = examQuestion(5).doubtfulWord!;
/** The Section A script with a blurry page: the upload screen highlights it from ?roll=9. */
const blurry = uploadBatch.find((script) => script.group === "attention" && script.roll !== null)!;
const blurryRoll = blurry.roll!;

export const needsYourEyes: NeedItem[] = [
  {
    kind: "blurry",
    who: `${blurry.name} · ${rollLabel(blurryRoll)}`,
    what: "Page 3 is too blurry to read. Ask for a clearer photo.",
    action: "Request photo",
    href: `/teacher/upload/?roll=${blurryRoll}`,
  },
  {
    kind: "handwriting",
    who: `${nusrat.name} · ${rollLabel(nusrat.roll)}`,
    what: `Rubrix is only ${q5Doubt.confidence}% sure of a word in Q5.`,
    action: "Check Q5",
    href: "/teacher/review/?q=5",
  },
  {
    kind: "noRoll",
    who: "Unnamed script",
    what: "No readable roll number on page 1.",
    action: "Match student",
    href: "/teacher/upload/?unmatched=1",
  },
];

/** "Needs your eyes" after what the teacher did on the upload screen (STORE_KEYS.uploads). */
export function needsAfterUploads(saved: unknown): NeedItem[] {
  const uploads = normalizeUploads(saved);
  const requestedAt = uploads.requested[String(blurryRoll)];
  return needsYourEyes.flatMap((item) => {
    if (item.kind === "noRoll" && uploads.matched.unmatched !== undefined) return [];
    if (item.kind === "blurry" && requestedAt) {
      return [{ ...item, what: `You asked for a clearer photo at ${formatClock(new Date(requestedAt))}.`, action: "See the request" }];
    }
    return [item];
  });
}

export interface DashboardCounts {
  /** Approved by you: the demo's 26, plus Nusrat's script once all six questions are approved. */
  approved: number;
  /** Released: the approved scripts, once the results go out. */
  released: number;
  /** Marked by Rubrix but not yet approved. */
  readyForReview: number;
  /** Scripts of the Section B exam still to approve. */
  left: number;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/**
 * The pipeline after the review (STORE_KEYS.review: `{ approved: number[] }`, question
 * numbers of Nusrat's script) and the release (STORE_KEYS.release: `{ released }`).
 */
export function dashboardCounts(review: unknown, release: unknown): DashboardCounts {
  const approvedQuestions = isRecord(review) && Array.isArray(review.approved) ? review.approved : [];
  const nusratDone = nusratAnswers.every((answer) => approvedQuestions.includes(answer.number));
  const approved = stageCount("approved") + (nusratDone ? 1 : 0);
  const released = isRecord(release) && release.released === true ? approved : 0;
  return {
    approved,
    released,
    readyForReview: stageCount("marked") - approved,
    left: annualExam.scripts - approved,
  };
}

/** The six pipeline stages with today's counts. */
export function pipelineWith(counts: DashboardCounts) {
  return dashboardPipeline.map((stage) => {
    if (stage.key === "approved") return { ...stage, count: counts.approved };
    if (stage.key === "released") return { ...stage, count: counts.released };
    return { ...stage };
  });
}

/** The exams table, with the Section B annual exam's "16 left" following the approvals. */
export function examsWith(exams: readonly TeacherExam[], counts: DashboardCounts): TeacherExam[] {
  return exams.map((exam, i) => (i === 0 && exam.stage === "review" ? { ...exam, stageLabel: `In review · ${counts.left} left` } : exam));
}

/** The topic with the lowest average so far. */
export const weakestTopic = topics.reduce((low, topic) => (topic.percent < low.percent ? topic : low));

/** The slip seen most often in the scripts Rubrix has marked so far. */
export const commonSlip = { text: "Unit of force left out", scripts: 29 } as const;
