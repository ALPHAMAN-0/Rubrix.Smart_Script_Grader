// Screen-only data for "11 Exams & Rubrics". The exams themselves come from ./demo.
import { annualExam, nusratAnswers, type ExamStage, type TeacherExam } from "./demo";

export type ExamListFilter = "all" | "progress" | "released" | "drafts";

export const EXAM_LIST_FILTERS: readonly { value: ExamListFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "progress", label: "In progress" },
  { value: "released", label: "Released" },
  { value: "drafts", label: "Drafts" },
];

const STAGE_FILTER: Record<ExamStage, Exclude<ExamListFilter, "all">> = {
  review: "progress",
  reading: "progress",
  released: "released",
  draft: "drafts",
};

export function inFilter(exam: TeacherExam, filter: ExamListFilter): boolean {
  return filter === "all" || STAGE_FILTER[exam.stage] === filter;
}

/** Exam name, subject or class: "class 10", "math", "annual". */
export function examMatches(exam: TeacherExam, query: string): boolean {
  const q = query.trim().toLowerCase();
  return !q || `${exam.name} ${exam.meta}`.toLowerCase().includes(q);
}

export function filterExamList(exams: readonly TeacherExam[], filter: ExamListFilter, query: string): TeacherExam[] {
  return exams.filter((exam) => inFilter(exam, filter) && examMatches(exam, query));
}

export function countExams(exams: readonly TeacherExam[], filter: ExamListFilter): number {
  return exams.filter((exam) => inFilter(exam, filter)).length;
}

export type ExamActionIcon = "review" | "upload" | "results" | "rubric";

export interface ExamAction {
  label: string;
  href: string;
  icon: ExamActionIcon;
}

/** Each stage has one next step, and it lands on a real screen. */
const STAGE_ACTION: Record<ExamStage, ExamAction> = {
  review: { label: "Continue review", href: "/teacher/review/", icon: "review" },
  reading: { label: "Upload scripts", href: "/teacher/upload/", icon: "upload" },
  released: { label: "See results", href: "/teacher/analytics/", icon: "results" },
  draft: { label: "Finish rubric", href: "/teacher/exams/new/", icon: "rubric" },
};

export function examAction(exam: TeacherExam): ExamAction {
  return STAGE_ACTION[exam.stage];
}

const annualRubric = `${nusratAnswers.length} questions · ${annualExam.fullMarks} marks`;

/** The rubric behind each exam. Both sections sit the same Annual exam paper. */
const RUBRICS: Record<string, string> = {
  "Annual exam|Physics · Class 9, Section B": annualRubric,
  "Annual exam|Physics · Class 9, Section A": annualRubric,
  "Class test 3|Physics · Class 10, Section A": "4 questions · 20 marks",
  "Class test 2|Physics · Class 9, Section B": "5 questions · 30 marks",
  "Model test|Higher Math · Class 10, Section A": "5 of 8 questions written",
};

export function rubricSummary(exam: TeacherExam): string {
  return RUBRICS[`${exam.name}|${exam.meta}`] ?? "Rubric saved";
}

/** "5 exams · 2 in progress · 2 released · 1 draft" */
export function examsSummary(exams: readonly TeacherExam[]): string {
  const drafts = countExams(exams, "drafts");
  return [
    `${exams.length} exams`,
    `${countExams(exams, "progress")} in progress`,
    `${countExams(exams, "released")} released`,
    `${drafts} ${drafts === 1 ? "draft" : "drafts"}`,
  ].join(" · ");
}
