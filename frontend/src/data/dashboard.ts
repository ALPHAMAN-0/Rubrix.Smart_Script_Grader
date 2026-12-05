// Screen-only data for "02 Teacher Dashboard". Shared numbers come from ./demo.
import { annualExam, dashboardPipeline, supportStudents, topics, type ExamStage, type TeacherExam } from "./demo";

/**
 * The demo's "now": Friday 4 December 2026, 2:30 pm. The page is prerendered at
 * build time, so it never reads the real clock (that would not match on hydration).
 */
export const DEMO_NOW = new Date(2026, 11, 4, 14, 30);

export type PipelineKey = (typeof dashboardPipeline)[number]["key"];

export function stageCount(key: PipelineKey): number {
  return dashboardPipeline.find((stage) => stage.key === key)!.count;
}

/** Marked by Rubrix but not yet approved: 40 - 26 = 14. */
export const readyForReview = stageCount("marked") - stageCount("approved");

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

const student = (name: string) => supportStudents.find((s) => s.name === name)!;
const rollLabel = (roll: number) => `Roll ${String(roll).padStart(2, "0")}`;
const tahmid = student("Tahmid Hasan");
const sadia = student("Sadia Islam");

export const needsYourEyes: NeedItem[] = [
  {
    kind: "blurry",
    who: `${tahmid.name} · ${rollLabel(tahmid.roll)}`,
    what: "Page 3 is too blurry to read. Ask for a clearer photo.",
    action: "Request photo",
    href: "/teacher/upload/",
  },
  {
    kind: "handwriting",
    who: `${sadia.name} · ${rollLabel(sadia.roll)}`,
    what: "Rubrix is only 62% sure of the handwriting in Q5.",
    action: "Check Q5",
    href: "/teacher/review/",
  },
  {
    kind: "noRoll",
    who: "Unnamed script",
    what: "No readable roll number on page 1.",
    action: "Match student",
    href: "/teacher/upload/",
  },
];

/** The topic with the lowest average so far. */
export const weakestTopic = topics.reduce((low, topic) => (topic.percent < low.percent ? topic : low));

/** The slip seen most often in the scripts Rubrix has marked so far. */
export const commonSlip = { text: "Unit of force left out", scripts: 29 } as const;
