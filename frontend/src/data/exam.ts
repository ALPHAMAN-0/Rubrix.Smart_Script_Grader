// Screen-only data for 03 Create Exam & Rubric. Shared numbers come from @/data/demo.

export type StepState = "done" | "current" | "todo";

export const examSetupSteps: { label: string; state: StepState }[] = [
  { label: "Exam details", state: "done" },
  { label: "Questions & rubric", state: "current" },
  { label: "Upload scripts", state: "todo" },
  { label: "Review & release", state: "todo" },
];

export const savedNote = "Saved 2 min ago";

/** The question being edited. Only question 3 has a full rubric in the demo. */
export const editingQuestion = 3;

export const answerLanguages = ["Bangla or English", "Bangla only", "English only"] as const;
export type AnswerLanguage = (typeof answerLanguages)[number];

export interface MarkingRule {
  id: string;
  label: string;
  on: boolean;
}

export const markingRules: MarkingRule[] = [
  { id: "half-marks", label: "Allow half marks", on: true },
  { id: "both-languages", label: "Accept answers in Bangla or English", on: true },
  { id: "spelling", label: "Don't take marks off for spelling", on: true },
  { id: "short-answers", label: "Flag very short answers that get full marks", on: false },
];

/** Answers Rubrix is less sure about than this go to the teacher. */
export const reviewThreshold = 80;

/** "Try your rubric": one sample answer and the marks Rubrix would give it, point by point. */
export const tryAnswer = {
  answerBn: "বস্তুর ভরবেগের পরিবর্তনের হার প্রযুক্ত বলের সমানুপাতিক। F = ma।",
  marks: [2, 0.5, 0],
  reason: "No unit of force and no example, so points 2 and 3 lose marks.",
} as const;
