import { describe, expect, it } from "vitest";
import { sumBy } from "@/lib/marks";
import { annualExam, nusrat, nusratAnswers, q3, q3Rubric, topics } from "./demo";
import {
  defaultMarks,
  examQuestion,
  examQuestions,
  questionTotal,
  scriptTotal,
  topicNamesBn,
} from "./exam-content";

const BANGLA = /[ঀ-৿]/;
const isHalfStep = (n: number) => Number.isInteger(n * 2);

describe("examQuestions", () => {
  it("has the six questions of Nusrat's script, in order", () => {
    expect(examQuestions.map((q) => q.number)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("matches the titles, marks, states and notes of nusratAnswers", () => {
    for (const answer of nusratAnswers) {
      const q = examQuestion(answer.number);
      expect(q).toMatchObject({
        title: answer.title,
        titleBn: answer.titleBn,
        marks: answer.max,
        awarded: answer.awarded,
        state: answer.state,
        noteBn: answer.noteBn,
      });
    }
  });

  it("still adds up to 22 of 30", () => {
    expect(sumBy(examQuestions, (q) => q.marks)).toBe(annualExam.fullMarks);
    expect(sumBy(examQuestions, (q) => q.awarded)).toBe(nusrat.total);
  });

  it("gives every question a rubric whose points add up to its marks", () => {
    for (const q of examQuestions) {
      expect(q.rubric.length).toBeGreaterThanOrEqual(3);
      expect(q.rubric.map((p) => p.id)).toEqual(q.rubric.map((_, i) => i + 1));
      expect(sumBy(q.rubric, (p) => p.max)).toBe(q.marks);
      expect(sumBy(q.rubric, (p) => p.awarded)).toBe(q.awarded);
      for (const p of q.rubric) {
        expect(isHalfStep(p.awarded) && isHalfStep(p.max)).toBe(true);
        expect(p.awarded).toBeGreaterThanOrEqual(0);
        expect(p.awarded).toBeLessThanOrEqual(p.max);
        expect(p.acceptWords.length).toBeGreaterThan(0);
        expect(p.quote.trim()).not.toBe("");
      }
    }
  });

  it("keeps question 3 exactly as before", () => {
    const q = examQuestion(3);
    expect(q.rubric).toEqual(q3Rubric);
    expect(q).toMatchObject({
      questionBn: q3.questionBn,
      questionEn: q3.questionEn,
      modelAnswerBn: q3.modelAnswerBn,
      feedbackBn: q3.feedbackBn,
      feedbackEn: q3.feedbackEn,
      rememberBn: q3.rememberBn,
      handwritingConfidence: q3.handwritingConfidence,
      meaningMatch: q3.meaningMatch,
      doubtfulWord: q3.doubtfulWord,
      topic: q3.topic,
      topicId: q3.topicLong,
      page: 2,
    });
  });

  it("writes every question in Bangla and in English", () => {
    for (const q of examQuestions) {
      for (const bn of [q.titleBn, q.topicBn, q.questionBn, q.modelAnswerBn, q.feedbackBn, q.rememberBn, q.noteBn]) {
        expect(bn).toMatch(BANGLA);
      }
      for (const en of [q.title, q.topic, q.questionEn, q.modelAnswerEn, q.feedbackEn, q.rememberEn, q.noteEn]) {
        expect(en).not.toMatch(BANGLA);
        expect(en.trim()).not.toBe("");
      }
      for (const p of q.rubric) {
        expect(p.titleBn).toMatch(BANGLA);
        expect(p.reasonBn).toMatch(BANGLA);
        expect(p.title).not.toMatch(BANGLA);
        expect(p.short).not.toMatch(BANGLA);
        expect(p.reason).not.toMatch(BANGLA);
      }
    }
  });

  it("links each question to its own analytics topic", () => {
    const names = topics.map((t) => t.name);
    expect(examQuestions.map((q) => q.topicId).sort()).toEqual([...names].sort());
    for (const q of examQuestions) expect(q.topicBn).toBe(topicNamesBn[q.topicId]);
  });

  it("says which script pages each answer is on", () => {
    expect(examQuestions.map((q) => q.page)).toEqual([1, 1, 2, 2, 3, 4]);
    expect(examQuestion(4).pages).toEqual([2, 3]);
    for (const q of examQuestions) {
      expect(q.pages[0]).toBe(q.page);
      for (const p of q.pages) expect(p).toBeLessThanOrEqual(nusrat.pages);
    }
  });

  it("reads each answer with a believable confidence", () => {
    for (const q of examQuestions) {
      expect(Number.isInteger(q.handwritingConfidence)).toBe(true);
      expect(q.handwritingConfidence).toBeGreaterThan(50);
      expect(q.handwritingConfidence).toBeLessThanOrEqual(100);
      expect(q.meaningMatch).toBeGreaterThan(0);
      expect(q.meaningMatch).toBeLessThanOrEqual(1);
    }
  });

  it("flags one doubtful word on question 5, the answer to check", () => {
    const q5 = examQuestion(5);
    expect(q5.state).toBe("check");
    expect(q5.doubtfulWord?.word).toMatch(BANGLA);
    expect(q5.doubtfulWord!.confidence).toBeLessThan(q5.handwritingConfidence);
    expect(examQuestions.filter((q) => q.doubtfulWord).map((q) => q.number)).toEqual([3, 5]);
  });

  it("gets the physics right in the model answers", () => {
    expect(examQuestion(1).modelAnswerBn).toContain("m/s");
    expect(examQuestion(2).modelAnswerBn).toContain("(12 − 2) ÷ (5 − 0) = 10 ÷ 5 = 2 m/s²");
    expect(examQuestion(4).modelAnswerBn).toContain("2 × 5 = 10 kg m/s");
    expect(examQuestion(4).modelAnswerBn).toContain("20 N");
    expect(examQuestion(5).modelAnswerBn).toMatch(/স্থিতি.*পিছলানো.*আবর্ত.*প্রবাহী/);
    expect(examQuestion(6).modelAnswerBn).toContain("জুল (J)");
  });

  it("throws for a question that is not on the paper", () => {
    expect(() => examQuestion(7)).toThrow(/question 7/i);
  });
});

describe("marks helpers", () => {
  it("starts from Rubrix's suggested marks, point by point", () => {
    expect(defaultMarks[3]).toEqual(q3Rubric.map((p) => p.awarded));
    expect(Object.keys(defaultMarks).map(Number)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("totals a question and the script from live marks", () => {
    expect(questionTotal(defaultMarks, 3)).toBe(3.5);
    expect(scriptTotal(defaultMarks)).toBe(22);
    const changed = { ...defaultMarks, 3: [2, 1, 1.5] };
    expect(questionTotal(changed, 3)).toBe(4.5);
    expect(scriptTotal(changed)).toBe(23);
  });

  it("falls back to the suggested marks for a question with no live marks", () => {
    expect(questionTotal({}, 5)).toBe(2.5);
    expect(scriptTotal({ 1: [0, 0, 0] })).toBe(19);
  });
});
