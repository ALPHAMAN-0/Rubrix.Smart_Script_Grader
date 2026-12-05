import { describe, expect, it } from "vitest";
import { lostMarkReasons, q3Rubric, topics } from "./demo";
import { practiceSet } from "./student";
import {
  checkPracticeAnswer,
  newtonPracticeSet,
  practiceSetSummary,
  scorePractice,
  type PracticeQuestion,
} from "./practice";

const BANGLA = /[ঀ-৿]/;
const correctAnswers = Object.fromEntries(newtonPracticeSet.map((q) => [q.id, String(q.answer)]));

describe("newtonPracticeSet", () => {
  it("has five questions with their own ids", () => {
    expect(newtonPracticeSet).toHaveLength(5);
    expect(new Set(newtonPracticeSet.map((q) => q.id)).size).toBe(5);
  });

  it("asks and explains every question in Bangla and in English", () => {
    for (const q of newtonPracticeSet) {
      expect(q.promptBn).toMatch(BANGLA);
      expect(q.explanationBn).toMatch(BANGLA);
      expect(q.promptEn).not.toMatch(BANGLA);
      expect(q.explanationEn).not.toMatch(BANGLA);
      expect(q.promptEn.length).toBeGreaterThan(10);
    }
  });

  it("gives choice questions four options in both languages and a valid answer", () => {
    const choices = newtonPracticeSet.filter((q) => q.kind === "choice");
    expect(choices.length).toBeGreaterThanOrEqual(3);
    for (const q of choices) {
      expect(q.options).toHaveLength(4);
      for (const option of q.options) {
        expect(option.bn).toMatch(BANGLA);
        expect(option.en).not.toMatch(BANGLA);
      }
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(4);
      expect(new Set(q.options.map((o) => o.en)).size).toBe(4);
    }
  });

  it("practises the points students lost, in the order of the brief", () => {
    const [unit, example, massWeight, fma, direction] = newtonPracticeSet;
    expect(unit.kind === "choice" && unit.options[unit.answer].en).toBe("newton (N)");
    expect(example.rubricPoint).toBe(3);
    expect(massWeight.rubricPoint).toBeNull();
    expect(massWeight.promptEn).toMatch(/mass/i);
    expect(lostMarkReasons.map((r) => r.reason)).toContain("Mixed up mass and weight");
    expect(fma.kind).toBe("numeric");
    expect(direction.explanationEn).toMatch(/direction/);
    for (const q of newtonPracticeSet) {
      if (q.rubricPoint !== null) expect(q3Rubric.map((p) => p.id)).toContain(q.rubricPoint);
    }
  });

  it("works out F = ma correctly in the numeric question", () => {
    const fma = newtonPracticeSet.find((q) => q.kind === "numeric")!;
    expect(fma.kind === "numeric" && fma.unit).toBe("N");
    expect(fma.answer).toBe(5 * 2);
    expect(fma.promptEn).toContain("5 kg");
    expect(fma.promptEn).toContain("2 m/s²");
  });

  it("belongs to the weakest analytics topic", () => {
    for (const q of newtonPracticeSet) expect(q.topicId).toBe("Newton's laws of motion");
    expect(topics.map((t) => t.name)).toContain(practiceSetSummary.topicId);
  });
});

describe("practiceSetSummary", () => {
  it("uses the design's title and time", () => {
    expect(practiceSetSummary.titleBn).toBe("নিউটনের গতিসূত্র: ৫টি অনুশীলনী প্রশ্ন");
    expect(practiceSetSummary.titleEn).toBe("Newton's laws of motion: 5 practice questions");
    expect(practiceSetSummary.minutes).toBe(15);
    expect(practiceSetSummary.minutesBn).toBe("সময় লাগবে প্রায় ১৫ মিনিট");
  });

  it("agrees with the set and with the student screens", () => {
    expect(practiceSetSummary.questions).toBe(newtonPracticeSet.length);
    expect(practiceSetSummary.questions).toBe(practiceSet.questions);
    expect(practiceSetSummary.minutes).toBe(practiceSet.minutes);
  });
});

describe("checkPracticeAnswer", () => {
  const choice = newtonPracticeSet[0] as Extract<PracticeQuestion, { kind: "choice" }>;
  const numeric = newtonPracticeSet.find((q) => q.kind === "numeric")!;

  it("accepts the right option as a number or as the string the store keeps", () => {
    expect(checkPracticeAnswer(choice, choice.answer)).toBe(true);
    expect(checkPracticeAnswer(choice, String(choice.answer))).toBe(true);
    expect(checkPracticeAnswer(choice, (choice.answer + 1) % 4)).toBe(false);
  });

  it("reads numbers typed with a unit, with spaces or in Bangla digits", () => {
    expect(checkPracticeAnswer(numeric, "10")).toBe(true);
    expect(checkPracticeAnswer(numeric, " 10 N ")).toBe(true);
    expect(checkPracticeAnswer(numeric, "১০")).toBe(true);
    expect(checkPracticeAnswer(numeric, "10.0")).toBe(true);
    expect(checkPracticeAnswer(numeric, 10)).toBe(true);
  });

  it("rejects wrong, empty and unreadable answers", () => {
    expect(checkPracticeAnswer(numeric, "20")).toBe(false);
    expect(checkPracticeAnswer(numeric, "")).toBe(false);
    expect(checkPracticeAnswer(numeric, "ten")).toBe(false);
    expect(checkPracticeAnswer(choice, "")).toBe(false);
    expect(checkPracticeAnswer(choice, null)).toBe(false);
    expect(checkPracticeAnswer(choice, undefined)).toBe(false);
  });
});

describe("scorePractice", () => {
  it("scores a perfect set", () => {
    expect(scorePractice(correctAnswers)).toMatchObject({ correct: 5, answered: 5, total: 5, percent: 100 });
  });

  it("scores an empty set without counting blanks as answers", () => {
    const score = scorePractice({});
    expect(score).toMatchObject({ correct: 0, answered: 0, total: 5, percent: 0 });
    expect(score.results.every((r) => !r.answered && !r.correct)).toBe(true);
  });

  it("reports each question on its own", () => {
    const score = scorePractice({ ...correctAnswers, 2: "1", 4: "", 5: undefined });
    expect(score).toMatchObject({ correct: 2, answered: 3, total: 5, percent: 40 });
    expect(score.results.map((r) => r.id)).toEqual([1, 2, 3, 4, 5]);
    expect(score.results[1]).toEqual({ id: 2, answered: true, correct: false });
    expect(score.results[3]).toEqual({ id: 4, answered: false, correct: false });
  });

  it("does not change the answers it is given", () => {
    const answers = { 1: "0" };
    const copy = { ...answers };
    scorePractice(answers);
    expect(answers).toEqual(copy);
  });
});
