// Every screen shows the same fictional class. These tests keep the numbers
// on different screens in agreement with each other.
import { describe, expect, it } from "vitest";
import { averagePercent, belowHalf, countPassed, highest, scoreBands } from "@/lib/analytics";
import { percent, sumBy } from "@/lib/marks";
import {
  annualExam,
  classScores,
  dashboardPipeline,
  nusrat,
  nusratAnswers,
  q3Rubric,
  scoreBandRanges,
  sectionBTrend,
  supportStudents,
  uploadBatch,
} from "./demo";

describe("Nusrat's script", () => {
  it("has six questions worth 30 marks in total", () => {
    expect(nusratAnswers).toHaveLength(6);
    expect(sumBy(nusratAnswers, (a) => a.max)).toBe(annualExam.fullMarks);
  });

  it("adds up to 22 of 30", () => {
    expect(sumBy(nusratAnswers, (a) => a.awarded)).toBe(22);
    expect(nusrat.total).toBe(22);
    expect(percent(nusrat.total, annualExam.fullMarks)).toBe(73);
  });

  it("gives question 3 the marks its rubric points add up to", () => {
    const q3 = nusratAnswers.find((a) => a.number === 3)!;
    expect(sumBy(q3Rubric, (p) => p.max)).toBe(q3.max);
    expect(sumBy(q3Rubric, (p) => p.awarded)).toBe(q3.awarded);
    expect(q3.awarded).toBe(3.5);
  });

  it("is roll 17 in section B", () => {
    expect(nusrat).toMatchObject({ name: "Nusrat Jahan", roll: 17, section: "B" });
  });
});

describe("Section B annual exam results", () => {
  it("has 42 scripts", () => {
    expect(classScores).toHaveLength(annualExam.scripts);
    expect(annualExam.scripts).toBe(42);
  });

  it("averages 64%", () => {
    expect(averagePercent(classScores, annualExam.fullMarks)).toBe(64);
    expect(sectionBTrend.at(-1)).toEqual({ exam: "Annual", percent: 64 });
  });

  it("matches the score bands drawn on the analytics chart", () => {
    expect(scoreBands(classScores, scoreBandRanges).map((b) => b.count)).toEqual([1, 4, 12, 18, 7]);
  });

  it("has 41 of 42 passing and a top score of 27", () => {
    expect(countPassed(classScores, annualExam.passMark)).toBe(41);
    expect(highest(classScores)).toBe(27);
  });

  it("lists the same five students under half marks as the support table", () => {
    expect(belowHalf(classScores, annualExam.fullMarks)).toEqual(supportStudents.map((s) => s.score));
  });

  it("includes Nusrat's 22", () => {
    expect(classScores).toContain(nusrat.total);
  });

  it("rises across the year's exams", () => {
    const values = sectionBTrend.map((t) => t.percent);
    expect(values).toEqual([52, 56, 58, 64]);
  });
});

describe("Dashboard pipeline", () => {
  it("has 14 scripts ready for review: marked but not yet approved", () => {
    const marked = dashboardPipeline.find((s) => s.key === "marked")!.count;
    const approved = dashboardPipeline.find((s) => s.key === "approved")!.count;
    expect(marked).toBe(40);
    expect(approved).toBe(26);
    expect(marked - approved).toBe(14);
  });

  it("never counts more than the 42 scripts", () => {
    for (const stage of dashboardPipeline) expect(stage.count).toBeLessThanOrEqual(annualExam.scripts);
  });
});

describe("Section A upload batch", () => {
  it("counts 15 ready, 2 in progress and 2 that need the teacher", () => {
    const by = (group: string) => uploadBatch.filter((s) => s.group === group).length;
    expect(by("ready")).toBe(15);
    expect(by("progress")).toBe(2);
    expect(by("attention")).toBe(2);
  });

  it("has 18 named students plus one script with no roll number", () => {
    expect(uploadBatch).toHaveLength(19);
    expect(uploadBatch.filter((s) => s.roll !== null)).toHaveLength(18);
  });

  it("uses names that are not in section B", () => {
    expect(uploadBatch.map((s) => s.name)).not.toContain(nusrat.name);
  });
});
