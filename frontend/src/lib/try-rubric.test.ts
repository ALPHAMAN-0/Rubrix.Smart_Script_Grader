import { describe, expect, it } from "vitest";
import { q3, q3Rubric } from "@/data/demo";
import {
  approxIncludes,
  countWords,
  matchWord,
  normalizeAnswer,
  tryRubric,
  wordLanguage,
  type TryPoint,
} from "./try-rubric";

/** The sample answer from the design: "Would get 2.5 / 5", points 2 / 0.5 / 0. */
const SAMPLE = "বস্তুর ভরবেগের পরিবর্তনের হার প্রযুক্ত বলের সমানুপাতিক। F = ma।";

/** Question 3's rubric as the editor keeps it: point 2 needs both F = ma and the unit. */
const Q3: TryPoint[] = q3Rubric.map((p) => ({ acceptWords: p.acceptWords, marks: p.max, needsAll: p.id === 2 }));

const point = (acceptWords: string[], marks = 2, needsAll = false): TryPoint => ({ acceptWords, marks, needsAll });

describe("normalizeAnswer", () => {
  it("ignores case, spaces and sentence punctuation", () => {
    expect(normalizeAnswer("  F =  MA।  ")).toBe("f=ma");
    expect(normalizeAnswer("Rate of\nchange, of momentum!")).toBe("rateofchangeofmomentum");
  });

  it("reads Bangla digits as digits and unifies maths signs", () => {
    expect(normalizeAnswer("২ m/s")).toBe("2m/s");
    expect(normalizeAnswer("v − u")).toBe("v-u");
    expect(normalizeAnswer("v – u")).toBe("v-u");
    expect(normalizeAnswer("2 × 5")).toBe("2*5");
    expect(normalizeAnswer("10 ÷ 5")).toBe("10/5");
    expect(normalizeAnswer("m/s²")).toBe("m/s2");
    expect(normalizeAnswer("m/s^2")).toBe("m/s2");
    expect(normalizeAnswer("kg m s⁻¹")).toBe("kgms-1");
  });

  it("drops invisible joiners and keeps Bangla letters intact", () => {
    expect(normalizeAnswer("ত্‌বরণ")).toBe("ত্বরণ");
    expect(normalizeAnswer("ভরবেগের  পরিবর্তনের হার")).toBe("ভরবেগেরপরিবর্তনেরহার");
  });
});

describe("wordLanguage", () => {
  it("tells Bangla words, English words and formulas apart", () => {
    expect(wordLanguage("ত্বরণ")).toBe("bn");
    expect(wordLanguage("নিউটন (N)")).toBe("bn");
    expect(wordLanguage("acceleration")).toBe("en");
    expect(wordLanguage("F = ma")).toBe("neutral");
    expect(wordLanguage("m/s²")).toBe("neutral");
    expect(wordLanguage("kg m/s")).toBe("neutral");
  });
});

describe("approxIncludes", () => {
  it("finds a pattern with at most k letters changed, added or left out", () => {
    expect(approxIncludes("the acceleraton grows", "acceleration", 1)).toBe(true);
    expect(approxIncludes("the accelleration grows", "acceleration", 1)).toBe(true);
    expect(approxIncludes("the acelerasion grows", "acceleration", 1)).toBe(false);
    expect(approxIncludes("anything", "ab", 2)).toBe(true);
  });
});

describe("matchWord", () => {
  it("finds a word whatever the case and spacing", () => {
    expect(matchWord(SAMPLE, "F = ma")).toBe("full");
    expect(matchWord("so f=MA", "F = ma")).toBe("full");
    expect(matchWord("ভরবেগের   পরিবর্তনের হার", "ভরবেগের পরিবর্তনের হার")).toBe("full");
    expect(matchWord("a = 2 m/s^2", "m/s²")).toBe("full");
    expect(matchWord("u = ২ m/s", "u = 2 m/s")).toBe("full");
    expect(matchWord("Δp = 0 - 10", "0 − 10")).toBe("full");
  });

  it("treats a part in brackets as optional", () => {
    expect(matchWord("বলের একক নিউটন", "নিউটন (N)")).toBe("full");
    expect(matchWord("বলের একক নিউটন (N)", "নিউটন (N)")).toBe("full");
    expect(matchWord("বলের একক N", "নিউটন (N)")).toBe("none");
    expect(matchWord("a = (v - u) / t", "(v − u)")).toBe("full");
  });

  it("counts every key word of a phrase, in any order and with endings, as the phrase", () => {
    expect(matchWord("momentum changes at a rate set by the force", "rate of change of momentum")).toBe("full");
    expect(matchWord("ভরবেগ পরিবর্তন হয় যে হারে", "ভরবেগের পরিবর্তনের হার")).toBe("full");
  });

  it("calls a phrase near when most of its key words are there", () => {
    expect(matchWord("the change in momentum", "rate of change of momentum")).toBe("near");
    expect(matchWord("ভরবেগের পরিবর্তন", "ভরবেগের পরিবর্তনের হার")).toBe("near");
  });

  it("does not call a phrase near on one key word out of three, or on a single word", () => {
    expect(matchWord("momentum", "rate of change of momentum")).toBe("none");
    expect(matchWord("speed", "acceleration")).toBe("none");
    expect(matchWord("a two-word answer", "সরণের হার")).toBe("none");
  });

  it("forgives one wrong letter in longer words only when asked", () => {
    expect(matchWord("the acceleraton grows", "acceleration")).toBe("none");
    expect(matchWord("the acceleraton grows", "acceleration", { forgiveSpelling: true })).toBe("full");
    // ন for ণ, the most common Bangla slip
    expect(matchWord("ত্বরন বেশি", "ত্বরণ", { forgiveSpelling: true })).toBe("full");
    // Short words must be exact even then.
    expect(matchWord("f = mv", "F = ma", { forgiveSpelling: true })).toBe("none");
    expect(matchWord("momentun change", "rate of change of momentum", { forgiveSpelling: true })).toBe("near");
  });

  it("finds nothing for an empty word", () => {
    expect(matchWord(SAMPLE, "   ")).toBe("none");
  });
});

describe("tryRubric: the design's sample answer to question 3", () => {
  it("gives 2.5 of 5: points 2, 0.5 and 0", () => {
    const result = tryRubric(SAMPLE, Q3, { forgiveSpelling: true });
    expect(result.points.map((p) => p.marks)).toEqual([2, 0.5, 0]);
    expect(result.points.map((p) => p.match)).toEqual(["full", "half", "none"]);
    expect(result.total).toBe(2.5);
    expect(result.max).toBe(5);
    expect(result.reason).toBe("No নিউটন (N) and none of ত্বরণ or acceleration, so points 2 and 3 lose marks.");
  });

  it("records what each point found and missed", () => {
    const [p1, p2, p3] = tryRubric(SAMPLE, Q3).points;
    expect(p1.found).toEqual(["ভরবেগের পরিবর্তনের হার"]);
    expect(p2.found).toEqual(["F = ma"]);
    expect(p2.missing).toEqual(["নিউটন (N)"]);
    expect(p3.found).toEqual([]);
    expect(p3.missing).toEqual(["ত্বরণ", "acceleration"]);
  });

  it("would give point 2 full marks if any one of its words were enough", () => {
    const anyWord = Q3.map((p) => ({ ...p, needsAll: false }));
    expect(tryRubric(SAMPLE, anyWord).points.map((p) => p.marks)).toEqual([2, 1, 0]);
  });

  it("gives full marks to the model answer", () => {
    const result = tryRubric(q3.modelAnswerBn, Q3);
    expect(result.total).toBe(5);
    expect(result.reason).toBe("Every point found what it looks for, so no marks are lost.");
  });
});

describe("tryRubric: half marks", () => {
  it("gives half marks when a point that needs every word finds only some", () => {
    const types = point(["স্থিতি", "পিছলানো", "আবর্ত", "প্রবাহী"], 2, true);
    const result = tryRubric("ঘর্ষণ দুই রকম: স্থিতি ঘর্ষণ ও পিছলানো ঘর্ষণ", [types]);
    expect(result.points[0]).toMatchObject({ marks: 1, match: "half", missing: ["আবর্ত", "প্রবাহী"] });
    expect(result.reason).toBe("No আবর্ত or প্রবাহী, so point 1 loses marks.");
  });

  it("gives full marks when it finds every word", () => {
    const both = point(["F = ma", "নিউটন (N)"], 1, true);
    expect(tryRubric("F = ma, একক নিউটন", [both]).points[0].marks).toBe(1);
  });

  it("gives half marks when most key words of an accepted phrase are there", () => {
    const law = point(["rate of change of momentum"], 2);
    const result = tryRubric("The change in momentum depends on the force.", [law]);
    expect(result.points[0]).toMatchObject({ marks: 1, match: "half", near: "rate of change of momentum" });
    expect(result.reason).toBe("Only part of “rate of change of momentum”, so point 1 loses marks.");
  });

  it("rounds half marks down to whole marks when half marks are off", () => {
    const result = tryRubric(SAMPLE, Q3, { allowHalf: false });
    expect(result.points.map((p) => p.marks)).toEqual([2, 0, 0]);
    expect(result.total).toBe(2);
    const three = point(["a b c", "x"], 3, true);
    expect(tryRubric("x", [three], { allowHalf: false }).points[0].marks).toBe(1);
    expect(tryRubric("x", [three]).points[0].marks).toBe(1.5);
  });
});

describe("tryRubric: languages", () => {
  it("only counts Bangla words (and formulas) when students answer in Bangla", () => {
    const result = tryRubric("The acceleration is less. F = ma", Q3, { language: "bn" });
    expect(result.points.map((p) => p.marks)).toEqual([0, 0.5, 0]);
    expect(result.points[2].missing).toEqual(["ত্বরণ"]);
  });

  it("only counts English words (and formulas) when students answer in English", () => {
    const result = tryRubric("ত্বরণ কম হয়। F = ma", Q3, { language: "en" });
    expect(result.points.map((p) => p.marks)).toEqual([0, 0.5, 0]);
  });

  it("counts both by default", () => {
    expect(tryRubric("acceleration ও ত্বরণ", Q3).points[2].marks).toBe(2);
  });
});

describe("tryRubric: reasons", () => {
  it("asks for an answer when there is none", () => {
    const result = tryRubric("   ", Q3);
    expect(result.total).toBe(0);
    expect(result.points.every((p) => p.marks === 0)).toBe(true);
    expect(result.reason).toBe("Type an answer to see how Rubrix would mark it.");
  });

  it("asks for rubric points when there are none", () => {
    expect(tryRubric(SAMPLE, []).reason).toBe("Add rubric points to try the rubric.");
    expect(tryRubric(SAMPLE, []).max).toBe(0);
  });

  it("names a point with no words to look for", () => {
    const result = tryRubric(SAMPLE, [point([" ", ""], 1)]);
    expect(result.points[0].marks).toBe(0);
    expect(result.reason).toBe("No words to look for in point 1, so point 1 loses marks.");
  });

  it("lists three missed points with commas", () => {
    const result = tryRubric("nothing useful", [point(["alpha"]), point(["beta", "gamma"], 1, true), point(["delta"])]);
    expect(result.reason).toBe("No alpha, none of beta or gamma and no delta, so points 1, 2 and 3 lose marks.");
  });

  it("ignores blank words between commas", () => {
    const [p] = tryRubric("x", [point(["alpha", " ", "beta "], 1)]).points;
    expect(p.missing).toEqual(["alpha", "beta"]);
  });
});

describe("tryRubric: very short answers", () => {
  const short = "ভরবেগের পরিবর্তনের হার, F = ma, নিউটন, ত্বরণ";

  it("flags a very short answer that gets full marks when the rule is on", () => {
    const result = tryRubric(short, Q3, { flagShort: true, modelAnswer: q3.modelAnswerBn });
    expect(result.total).toBe(5);
    expect(result.flagged).toBe(true);
  });

  it("does not flag it when the rule is off, or when the answer loses marks", () => {
    expect(tryRubric(short, Q3, { modelAnswer: q3.modelAnswerBn }).flagged).toBe(false);
    expect(tryRubric(SAMPLE, Q3, { flagShort: true, modelAnswer: q3.modelAnswerBn }).flagged).toBe(false);
  });

  it("does not flag a full-length answer", () => {
    expect(tryRubric(q3.modelAnswerBn, Q3, { flagShort: true, modelAnswer: q3.modelAnswerBn }).flagged).toBe(false);
  });

  it("counts words on spaces", () => {
    expect(countWords("  F = ma  ")).toBe(3);
    expect(countWords("")).toBe(0);
  });
});
