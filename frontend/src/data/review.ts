// Screen-only data for "05 Script Review". Shared numbers come from ./demo.
import { annualExam, dashboardPipeline, nusrat, q3 } from "./demo";

/** Where Nusrat's script sits in the Section B batch. */
export const reviewBatch = {
  scriptNumber: nusrat.scriptNumber,
  scripts: annualExam.scripts,
  approved: dashboardPipeline.find((stage) => stage.key === "approved")?.count ?? 0,
} as const;

/** The scanned pages of the script; only the page with question 3 is drawn in this demo. */
export const scriptPages = Array.from({ length: nusrat.pages }, (_, i) => i + 1);
export const shownPage = 2;

/** Zoom steps for the script viewer, in percent. */
export const zoomSteps = [75, 100, 125, 150] as const;

export type CleanupIcon = "crop" | "sun" | "scan" | "warn";

/** What Rubrix did to the phone photo before reading it. */
export const cleanupSteps: { icon: CleanupIcon; label: string }[] = [
  { icon: "crop", label: "Straightened 3°" },
  { icon: "sun", label: "Shadow removed" },
  { icon: "scan", label: `Handwriting read · ${q3.handwritingConfidence}% sure` },
  { icon: "warn", label: "1 word to check" },
];

/**
 * The word Rubrix is unsure of, in the sheet's design pixels (560 wide):
 * "ভরবেগের" on the second line of the answer.
 */
export const doubtfulWordBox = { left: 116, top: 100, width: 86, height: 40 } as const;
