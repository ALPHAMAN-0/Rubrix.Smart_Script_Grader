// Data used only by the student screens (07 Student Result, 08 Student Feedback).
// Shared numbers (marks, names, rubric) come from ./demo.

import { annualExam, nusrat, q3, teacher } from "./demo";

export type StudentLanguage = "bn" | "en";

export const studentClass = {
  bn: "নবম শ্রেণি, শাখা খ",
  en: `${annualExam.classLabel}, Section ${nusrat.section}`,
} as const;

export const subject = { bn: "পদার্থবিজ্ঞান", en: annualExam.subject } as const;

/** Results went out on Friday, 4 December 2026. */
export const resultRelease = { day: 4, month: { bn: "ডিসেম্বর", en: "December" } } as const;

/** Nusrat's total in the exam before this one, for the trend line. */
export const previousExam = { name: { bn: "ক্লাস টেস্ট ২", en: "Class test 2" }, total: 19 } as const;

export const teacherBn = {
  initials: "শি",
  /** How students address her: "শিরিন ম্যাডাম". */
  address: `${teacher.nameBn.split(" ")[0]} ম্যাডাম`,
} as const;

/** The practice set the teacher sent after the exam. */
export const practiceSet = { questions: 5, minutes: 15, topic: { bn: "নিউটনের গতিসূত্র", en: q3.topic } } as const;

/** The scan of question 3's answer is on page 2 of Nusrat's script. */
export const q3AnswerPage = 2;

/** Row notes in English, by question number (the Bangla ones are in demo.ts). */
export const answerNotesEn: Record<number, string> = {
  1: "Full marks",
  2: "One mistake finding the slope",
  3: "Left out the unit of force",
  4: "Right method, one step missing",
  5: "Wrote two of the four types",
  6: "Definition right, example incomplete",
};

/** Letter grade on the Bangladesh secondary scale (SSC). */
export function gradeFor(percent: number): string {
  if (percent >= 80) return "A+";
  if (percent >= 70) return "A";
  if (percent >= 60) return "A-";
  if (percent >= 50) return "B";
  if (percent >= 40) return "C";
  if (percent >= 33) return "D";
  return "F";
}
