// Screen-only data for 06 Class Analytics. Shared numbers come from @/data/demo.
import { annualExam, nusratAnswers, sectionBTrend } from "./demo";

/** The exams the Annual exam can be compared with (every earlier exam this year). */
export const compareExams = sectionBTrend
  .slice(0, -1)
  .map((e) => e.exam)
  .reverse();
export const defaultCompare = "Class test 2";

/** Bar colour per score band, lowest first (as in the design). */
export const bandTones = ["pen", "sun", "sky", "ok", "ok"] as const;

/** "What changed this exam": sample figures, shown with the "Sample data" pill. */
export const impact = {
  secondsPerScript: 160,
  minutesByHand: 9,
  /** One suggested mark per answer: 42 scripts × 6 questions. */
  suggestedMarks: annualExam.scripts * nusratAnswers.length,
  marksChanged: 23,
  withFeedback: annualExam.scripts,
  /** Newton's laws in Class test 2, before this exam. */
  weakestTopicBefore: 41,
} as const;

/** The practice sets page: every support student's set, and the class set on the weakest topic. */
export const PRACTICE_SETS_HREF = "/teacher/analytics/practice/";
export const CLASS_SET_HREF = `${PRACTICE_SETS_HREF}?set=class`;
