// Every key the demo keeps in localStorage. All state stays in this browser:
// the mockup has no backend (competition rule until 11 Dec 2026).
export const STORE_KEYS = {
  /** { language: "en" | "bn"; palette: "colorful" | "classic" } */
  settings: "rubrix:settings",
  /** Teacher's review of Nusrat's script: { marks: Record<question, number[]>; approved: number[]; flagged: boolean; flagReason?: string }. Feedback edits live in "rubrix:review:feedback". */
  review: "rubrix:review:nusrat",
  /** Results release for the Section B annual exam: { released: boolean; releasedAt: string | null } */
  release: "rubrix:release:annual-b",
  /** Section A upload batch actions: requested photos, matched scripts, marking started */
  uploads: "rubrix:upload:section-a",
  /** Exam being edited: questions, rubric points, marking rules */
  exam: "rubrix:exam:annual-9",
  /** Practice sets the teacher approved or sent */
  practiceSets: "rubrix:practice-sets:annual-b",
  /** Nusrat's practice answers: { answers: Record<number, string>; submitted: boolean } */
  practice: "rubrix:practice:nusrat",
  /** Questions Nusrat sent to her teacher about her marks */
  messages: "rubrix:messages:nusrat",
} as const;

export type StoreKey = (typeof STORE_KEYS)[keyof typeof STORE_KEYS];
