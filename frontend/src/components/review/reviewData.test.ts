import { describe, expect, it } from "vitest";
import { nusrat } from "@/data/demo";
import { handwritingToCheck, stageCount } from "@/data/dashboard";
import { defaultMarks, examQuestions, scriptTotal } from "@/data/exam-content";
import {
  FLAG_REASONS,
  REVIEW_FEEDBACK_KEY,
  cleanupStepsFor,
  initialReview,
  nextUnapproved,
  normalizeFeedback,
  normalizeReview,
  parseQuestion,
  reviewBatch,
  reviewQueue,
  scriptsApproved,
} from "@/data/review";
import { annualScore, roster } from "@/data/students";

describe("review queue", () => {
  it("lists the 14 scripts Rubrix marked that still wait for the teacher", () => {
    expect(reviewQueue).toHaveLength(stageCount("marked") - stageCount("approved"));
    expect(reviewQueue).toHaveLength(14);
  });

  it("starts with Nusrat's script at its batch position and suggested total", () => {
    const [first] = reviewQueue;
    expect(first).toMatchObject({ name: nusrat.name, roll: nusrat.roll, scriptNumber: nusrat.scriptNumber, demo: true });
    expect(first.suggested).toBe(scriptTotal(defaultMarks));
    expect(first.suggested).toBe(nusrat.total);
  });

  it("takes the other Section B students from the roster, with their annual totals", () => {
    const others = reviewQueue.slice(1);
    expect(others.every((s) => !s.demo)).toBe(true);
    for (const script of others) {
      const student = roster.find((s) => s.roll === script.roll)!;
      expect(student.name).toBe(script.name);
      expect(script.suggested).toBe(annualScore(student));
    }
    expect(new Set(reviewQueue.map((s) => s.roll)).size).toBe(reviewQueue.length);
    expect(reviewQueue.map((s) => s.scriptNumber)).toEqual(reviewQueue.map((_, i) => nusrat.scriptNumber + i));
  });

  it("flags handwriting to check on as many scripts as the dashboard counts, and low totals", () => {
    const withWords = reviewQueue.filter((s) => s.wordsToCheck > 0);
    expect(withWords).toHaveLength(handwritingToCheck);
    expect(reviewQueue[0].wordsToCheck).toBe(examQuestions.filter((q) => q.doubtfulWord).length);
    const sadia = reviewQueue.find((s) => s.name === "Sadia Islam")!;
    expect(sadia).toMatchObject({ wordsToCheck: 1, belowHalf: true });
    expect(reviewQueue.filter((s) => s.belowHalf).map((s) => s.name)).toEqual(["Sadia Islam", "Mitu Akter"]);
  });
});

describe("review batch", () => {
  it("counts Nusrat's script once all six answers are approved", () => {
    expect(reviewBatch).toMatchObject({ scriptNumber: 18, scripts: 42, approved: 26 });
    expect(scriptsApproved(false)).toBe(26);
    expect(scriptsApproved(true)).toBe(27);
  });
});

describe("saved review", () => {
  it("starts from Rubrix's marks with questions 1 and 2 already approved", () => {
    expect(initialReview).toEqual({ marks: {}, approved: [1, 2], flagged: false });
    expect(normalizeReview(null)).toEqual(initialReview);
    expect(normalizeReview("nonsense")).toEqual(initialReview);
  });

  it("keeps valid marks and approvals and drops anything that does not fit the paper", () => {
    const saved = normalizeReview({
      marks: { 3: [2, 1, 1], 5: [1, 1], 6: [2, 1, 1, 1, 9], 9: [1] },
      approved: [4, 1, 3, 3, 9, "2"],
      flagged: false,
      flagReason: "Blurry page",
    });
    expect(saved).toEqual({ marks: { 3: [2, 1, 1] }, approved: [1, 3, 4], flagged: false });
  });

  it("keeps the flag and its reason", () => {
    expect(normalizeReview({ approved: [], flagged: true, flagReason: "Blurry page" })).toEqual({
      marks: {},
      approved: [],
      flagged: true,
      flagReason: "Blurry page",
    });
    expect(normalizeReview({ flagged: "yes" }).flagged).toBe(false);
  });

  it("reads saved feedback per question and language", () => {
    expect(REVIEW_FEEDBACK_KEY).toBe("rubrix:review:feedback");
    expect(normalizeFeedback(null)).toEqual({});
    expect(normalizeFeedback({ 3: { en: "Add the unit.", bn: 4 }, 8: { en: "x" }, 5: "no" })).toEqual({ 3: { en: "Add the unit." } });
  });
});

describe("questions", () => {
  it("reads ?q= as a question of the paper", () => {
    expect(parseQuestion("5")).toBe(5);
    expect(parseQuestion("1")).toBe(1);
    expect(parseQuestion("7")).toBeNull();
    expect(parseQuestion("2.5")).toBeNull();
    expect(parseQuestion("")).toBeNull();
    expect(parseQuestion(null)).toBeNull();
  });

  it("finds the next question still to approve, wrapping round to the start", () => {
    expect(nextUnapproved(3, [1, 2, 3])).toBe(4);
    expect(nextUnapproved(4, [1, 2, 3, 4, 6])).toBe(5);
    expect(nextUnapproved(6, [2, 3, 4, 5, 6])).toBe(1);
    expect(nextUnapproved(6, [1, 2, 3, 4, 5, 6])).toBeNull();
  });

  it("describes the photo clean-up with the open answer's reading", () => {
    expect(cleanupStepsFor(3).map((s) => s.label)).toEqual([
      "Straightened 3°",
      "Shadow removed",
      "Handwriting read · 94% sure",
      "1 word to check",
    ]);
    expect(cleanupStepsFor(6).map((s) => s.label)).toEqual(["Straightened 3°", "Shadow removed", "Handwriting read · 93% sure"]);
  });

  it("offers the flag reasons from the design", () => {
    expect(FLAG_REASONS.map((r) => r.label)).toEqual(["Blurry page", "Wrong roll number", "Needs a second marker", "Other"]);
  });
});
