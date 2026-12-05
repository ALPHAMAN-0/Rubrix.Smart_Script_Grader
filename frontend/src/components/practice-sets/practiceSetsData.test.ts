import { describe, expect, it } from "vitest";
import { supportStudents, topics } from "@/data/demo";
import { newtonPracticeSet } from "@/data/practice";
import {
  DRAFT,
  SET_SIZE,
  buildSet,
  classSet,
  practiceSets,
  savedSet,
  topicList,
  topicQuestions,
  withEdits,
} from "@/data/practice-sets";

describe("practice sets", () => {
  it("drafts five questions for each support student from the topics they lost marks on", () => {
    const students = practiceSets.filter((set) => set.kind === "student");
    expect(students.map((set) => set.name)).toEqual(supportStudents.map((s) => s.name));
    for (const set of students) {
      expect(set.questions).toHaveLength(SET_SIZE);
      for (const question of set.questions) expect(set.topics).toContain(question.topicId);
    }
    expect(practiceSets.find((set) => set.id === "roll-38")!.topics).toEqual(["Work and energy", "Units and measurement"]);
  });

  it("gives the class the Newton's laws set", () => {
    expect(classSet).toMatchObject({ id: "class", students: 42, recipient: "the class" });
    expect(classSet.questions).toBe(newtonPracticeSet);
  });

  it("takes three questions from the first topic and two from the second", () => {
    const set = buildSet(["Friction", "Momentum"]);
    expect(set.map((q) => q.topicId)).toEqual(["Friction", "Friction", "Friction", "Momentum", "Momentum"]);
    expect(buildSet(["Newton's laws of motion"])).toEqual(newtonPracticeSet);
  });

  it("has three questions with unique ids for every other topic, each with a right answer", () => {
    for (const topic of topics.filter((t) => t.name !== "Newton's laws of motion")) {
      expect(topicQuestions.filter((q) => q.topicId === topic.name)).toHaveLength(3);
    }
    const ids = [...newtonPracticeSet, ...topicQuestions].map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of topicQuestions) {
      if (q.kind === "choice") expect(q.options[q.answer]).toBeDefined();
      expect(q.promptBn).not.toBe("");
    }
  });

  it("names the topics in plain English", () => {
    expect(topicList(["Newton's laws of motion", "Units and measurement"])).toBe("Newton's laws and Units");
    expect(topicList(["Friction"])).toBe("Friction");
    expect(topicList(["Friction", "Momentum", "Work and energy"])).toBe("Friction, Momentum and Work and energy");
  });
});

describe("savedSet", () => {
  it("is a draft when nothing readable is saved", () => {
    expect(savedSet(null, "class")).toBe(DRAFT);
    expect(savedSet({ class: "sent" }, "class")).toBe(DRAFT);
    expect(savedSet({ class: { status: "lost" } }, "class")).toEqual(DRAFT);
  });

  it("keeps the status, the send time and well formed edits", () => {
    const saved = savedSet(
      { class: { status: "sent", sentAt: "2026-12-04T08:41:00.000Z", edits: { 1: { promptEn: "A", promptBn: "আ" }, 2: { promptEn: 3 } } } },
      "class",
    );
    expect(saved).toEqual({ status: "sent", sentAt: "2026-12-04T08:41:00.000Z", edits: { 1: { promptEn: "A", promptBn: "আ" } } });
    expect(savedSet({ class: { status: "approved", sentAt: "x", edits: [] } }, "class")).toEqual({ status: "approved", sentAt: null, edits: {} });
  });

  it("puts the teacher's wording in place of the draft's", () => {
    const questions = withEdits(classSet, { ...DRAFT, edits: { 1: { promptEn: "Unit of force?", promptBn: "বলের একক?" } } });
    expect(questions[0]).toMatchObject({ promptEn: "Unit of force?", promptBn: "বলের একক?", edited: true });
    expect(questions[1].edited).toBe(false);
  });
});
