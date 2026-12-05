import { describe, expect, it } from "vitest";
import { tryRubric } from "@/lib/try-rubric";
import { annualExam, q3, q3Rubric } from "./demo";
import { examQuestions } from "./exam-content";
import {
  addPoint,
  addQuestion,
  durationLabel,
  examDateLabel,
  examTitle,
  isExamDraft,
  marksSet,
  moveQuestion,
  pointsSplit,
  questionFromQuery,
  removePoint,
  removeQuestion,
  SAMPLE_EXAM,
  savedLabel,
  splitWords,
  stepStates,
  tryAnswer,
  tryOptionsOf,
  tryPointsOf,
  updateDetails,
  updatePoint,
  updateQuestion,
} from "./exam";

const q = (n: number) => SAMPLE_EXAM.questions[n - 1];

describe("the sample exam", () => {
  it("has the six questions in order, adding up to the full marks", () => {
    expect(SAMPLE_EXAM.questions.map((x) => x.title)).toEqual(examQuestions.map((x) => x.title));
    expect(SAMPLE_EXAM.questions.map((x) => x.marks)).toEqual([3, 4, 5, 6, 5, 7]);
    expect(marksSet(SAMPLE_EXAM)).toBe(annualExam.fullMarks);
  });

  it("keeps each question's wording, model answer, topic and rubric", () => {
    expect(q(3)).toMatchObject({ question: q3.questionBn, modelAnswer: q3.modelAnswerBn, topic: q3.topicLong });
    expect(q(3).points.map((p) => p.title)).toEqual(q3Rubric.map((p) => p.title));
    expect(q(3).points.map((p) => p.marks)).toEqual(q3Rubric.map((p) => p.max));
    expect(q(3).points[0].words).toBe("ভরবেগের পরিবর্তনের হার, rate of change of momentum, proportional");
    for (const question of SAMPLE_EXAM.questions) expect(pointsSplit(question)).toBe(question.marks);
  });

  it("marks the points that need every word: graph values, F = ma with its unit, the four types", () => {
    const needsAll = SAMPLE_EXAM.questions.flatMap((x, i) => x.points.filter((p) => p.needsAll).map((p) => `Q${i + 1}.${x.points.indexOf(p) + 1}`));
    expect(needsAll).toEqual(["Q2.2", "Q3.2", "Q5.2"]);
  });

  it("starts question 3 with the design's sample answer and the others empty", () => {
    expect(q(3).tryAnswer).toBe(tryAnswer);
    expect(SAMPLE_EXAM.questions.filter((x) => x.tryAnswer)).toHaveLength(1);
  });

  it("has the exam details and the design's marking rules", () => {
    expect(SAMPLE_EXAM.details).toEqual({
      name: "Annual exam",
      subject: "Physics",
      classLabel: "Class 9",
      section: "B",
      date: "2026-11-26",
      startTime: "10:00",
      duration: 90,
      fullMarks: 30,
      passMark: 10,
    });
    expect(q(3).rules).toEqual({ halfMarks: true, spelling: true, flagShort: false });
    expect(q(3).threshold).toBe(80);
    expect(q(3).language).toBe("Bangla or English");
    expect(SAMPLE_EXAM.savedAt).toBeNull();
  });

  it("gives the design's 2.5 / 5 for question 3's sample answer", () => {
    const result = tryRubric(q(3).tryAnswer, tryPointsOf(q(3)), tryOptionsOf(q(3)));
    expect(result.points.map((p) => p.marks)).toEqual([2, 0.5, 0]);
    expect(result.total).toBe(2.5);
    expect(result.max).toBe(5);
  });
});

describe("isExamDraft", () => {
  it("accepts the sample and a round trip through JSON", () => {
    expect(isExamDraft(SAMPLE_EXAM)).toBe(true);
    expect(isExamDraft(JSON.parse(JSON.stringify(SAMPLE_EXAM)))).toBe(true);
  });

  it("rejects anything else", () => {
    expect(isExamDraft(null)).toBe(false);
    expect(isExamDraft("exam")).toBe(false);
    expect(isExamDraft({ ...SAMPLE_EXAM, version: 2 })).toBe(false);
    expect(isExamDraft({ ...SAMPLE_EXAM, details: null })).toBe(false);
    expect(isExamDraft({ ...SAMPLE_EXAM, details: { ...SAMPLE_EXAM.details, fullMarks: "30" } })).toBe(false);
    expect(isExamDraft({ ...SAMPLE_EXAM, questions: "six" })).toBe(false);
    expect(isExamDraft({ ...SAMPLE_EXAM, questions: [] })).toBe(false);
    expect(isExamDraft({ ...SAMPLE_EXAM, questions: [{ id: "q1" }] })).toBe(false);
    expect(isExamDraft({ ...SAMPLE_EXAM, questions: [{ ...q(1), points: [{ id: 1 }] }] })).toBe(false);
  });
});

describe("questions", () => {
  it("adds a blank question with one empty rubric point at the end", () => {
    const next = addQuestion(SAMPLE_EXAM);
    expect(next.questions).toHaveLength(7);
    const added = next.questions[6];
    expect(added).toMatchObject({ title: "", topic: null, marks: 1, question: "", modelAnswer: "", tryAnswer: "", threshold: 80 });
    expect(added.points).toEqual([{ id: expect.any(String), title: "", words: "", marks: 1, needsAll: false }]);
    expect(marksSet(next)).toBe(31);
    const again = addQuestion(next);
    const ids = again.questions.flatMap((x) => [x.id, ...x.points.map((p) => p.id)]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(SAMPLE_EXAM.questions).toHaveLength(6);
  });

  it("removes a question", () => {
    const next = removeQuestion(SAMPLE_EXAM, q(2).id);
    expect(next.questions.map((x) => x.title)).toEqual(
      [1, 3, 4, 5, 6].map((n) => q(n).title),
    );
  });

  it("moves a question up and down, and stays put at the ends", () => {
    const up = moveQuestion(SAMPLE_EXAM, q(3).id, -1);
    expect(up.questions.slice(0, 3).map((x) => x.id)).toEqual([q(1).id, q(3).id, q(2).id]);
    const down = moveQuestion(SAMPLE_EXAM, q(3).id, 1);
    expect(down.questions.slice(2, 4).map((x) => x.id)).toEqual([q(4).id, q(3).id]);
    expect(moveQuestion(SAMPLE_EXAM, q(1).id, -1)).toBe(SAMPLE_EXAM);
    expect(moveQuestion(SAMPLE_EXAM, q(6).id, 1)).toBe(SAMPLE_EXAM);
    expect(moveQuestion(SAMPLE_EXAM, "nope", 1)).toBe(SAMPLE_EXAM);
  });

  it("updates one question and leaves the others alone", () => {
    const next = updateQuestion(SAMPLE_EXAM, q(3).id, { marks: 6, title: "Second law" });
    expect(next.questions[2]).toMatchObject({ marks: 6, title: "Second law" });
    expect(next.questions[1]).toBe(q(2));
    expect(marksSet(next)).toBe(31);
  });
});

describe("rubric points", () => {
  it("adds, updates and removes a point", () => {
    const added = addPoint(SAMPLE_EXAM, q(3).id);
    const points = added.questions[2].points;
    expect(points).toHaveLength(4);
    expect(points[3]).toMatchObject({ title: "", words: "", marks: 0, needsAll: false });
    expect(pointsSplit(added.questions[2])).toBe(5);

    const edited = updatePoint(added, q(3).id, points[3].id, { title: "Names the unit", words: "newton, N", marks: 1, needsAll: true });
    expect(edited.questions[2].points[3]).toMatchObject({ title: "Names the unit", words: "newton, N", marks: 1, needsAll: true });
    expect(pointsSplit(edited.questions[2])).toBe(6);

    const removed = removePoint(edited, q(3).id, points[3].id);
    expect(removed.questions[2].points).toEqual(q(3).points);
  });

  it("splits typed words on commas and drops blanks", () => {
    expect(splitWords(" F = ma ,নিউটন (N),, ")).toEqual(["F = ma", "নিউটন (N)"]);
    expect(splitWords("")).toEqual([]);
  });

  it("turns a question into what the try-out needs", () => {
    expect(tryPointsOf(q(3))[1]).toEqual({ acceptWords: ["F = ma", "নিউটন (N)"], marks: 1, needsAll: true });
    expect(tryOptionsOf(q(3))).toEqual({
      allowHalf: true,
      forgiveSpelling: true,
      flagShort: false,
      language: "any",
      modelAnswer: q3.modelAnswerBn,
    });
    const bangla = updateQuestion(SAMPLE_EXAM, q(3).id, { language: "Bangla only" }).questions[2];
    expect(tryOptionsOf(bangla).language).toBe("bn");
    const english = updateQuestion(SAMPLE_EXAM, q(3).id, { language: "English only" }).questions[2];
    expect(tryOptionsOf(english).language).toBe("en");
  });
});

describe("exam details", () => {
  it("updates the details", () => {
    const next = updateDetails(SAMPLE_EXAM, { fullMarks: 40, section: "A" });
    expect(next.details).toMatchObject({ fullMarks: 40, section: "A", name: "Annual exam" });
  });

  it("titles the exam from its details", () => {
    expect(examTitle(SAMPLE_EXAM.details)).toBe("Annual exam · Physics, Class 9");
    expect(examTitle({ ...SAMPLE_EXAM.details, name: "  " })).toBe("Untitled exam · Physics, Class 9");
  });

  it("writes the date and time allowed in words", () => {
    expect(examDateLabel("2026-11-26")).toBe("Thursday, 26 November 2026");
    expect(examDateLabel("")).toBe("No date set");
    expect(examDateLabel("26/11")).toBe("No date set");
    expect(durationLabel(90)).toBe("1 hour 30 minutes");
    expect(durationLabel(60)).toBe("1 hour");
    expect(durationLabel(120)).toBe("2 hours");
    expect(durationLabel(45)).toBe("45 minutes");
  });
});

describe("helpers for the screens", () => {
  it("marks steps before the current one done and the ones after it to do", () => {
    expect(stepStates("questions")).toEqual(["done", "current", "todo", "todo"]);
    expect(stepStates("details")).toEqual(["current", "todo", "todo", "todo"]);
    expect(stepStates("release")).toEqual(["done", "done", "done", "current"]);
  });

  it("reads ?q=N as a question position", () => {
    expect(questionFromQuery("3", 6)).toBe(2);
    expect(questionFromQuery("6", 6)).toBe(5);
    expect(questionFromQuery("7", 6)).toBeNull();
    expect(questionFromQuery("0", 6)).toBeNull();
    expect(questionFromQuery("two", 6)).toBeNull();
    expect(questionFromQuery(null, 6)).toBeNull();
  });

  it("says when the exam was saved", () => {
    expect(savedLabel(null)).toBe("Saved 2 min ago");
    expect(savedLabel(new Date(2026, 11, 4, 9, 5).toISOString())).toBe("Saved at 09:05");
    expect(savedLabel("not a date")).toBe("Saved 2 min ago");
  });
});
