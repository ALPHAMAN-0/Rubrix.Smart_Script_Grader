import { describe, expect, it } from "vitest";
import { annualExam, classScores, nusrat, sectionBTrend, supportStudents, topScorer, topics, uploadBatch } from "@/data/demo";
import { previousExam } from "@/data/student";
import {
  annualScore,
  changeSinceLast,
  changeWords,
  examHistory,
  filterRoster,
  findStudent,
  isImproving,
  needsSupport,
  parseRoll,
  roster,
  rosterCounts,
  sortRoster,
  studentActions,
  studentByRoll,
  studentsHref,
} from "@/data/students";
import { averagePercent } from "@/lib/analytics";

const byName = (name: string) => roster.find((s) => s.name === name)!;

describe("Section B roster: agrees with the shared demo data", () => {
  it("has one student per script, with rolls 1 to 42", () => {
    expect(roster).toHaveLength(annualExam.scripts);
    expect(roster.map((s) => s.roll)).toEqual(Array.from({ length: annualExam.scripts }, (_, i) => i + 1));
  });

  it("gives the annual scores of classScores, exactly", () => {
    const sorted = (xs: readonly number[]) => [...xs].sort((a, b) => a - b);
    expect(sorted(roster.map(annualScore))).toEqual(sorted(classScores));
  });

  it("keeps the people other screens name, with their rolls and scores", () => {
    const fixed = [
      { name: nusrat.name, roll: nusrat.roll, score: nusrat.total },
      topScorer,
      ...supportStudents.map(({ name, roll, score }) => ({ name, roll, score })),
    ];
    for (const person of fixed) {
      const student = byName(person.name);
      expect(student, person.name).toBeDefined();
      expect(student.roll).toBe(person.roll);
      expect(annualScore(student)).toBe(person.score);
    }
  });

  it("uses unique names that never clash with Section A", () => {
    const names = roster.map((s) => s.name);
    expect(new Set(names).size).toBe(names.length);
    const sectionA = new Set(uploadBatch.map((s) => s.name));
    expect(names.filter((n) => sectionA.has(n))).toEqual([]);
  });

  it("follows the class average of every exam this year", () => {
    sectionBTrend.forEach((exam, i) => {
      expect(averagePercent(roster.map((s) => s.scores[i]), annualExam.fullMarks), exam.exam).toBe(exam.percent);
    });
  });

  it("matches the change since Class test 2 that analytics shows for the support students", () => {
    for (const support of supportStudents) {
      expect(changeSinceLast(byName(support.name)), support.name).toBe(support.change);
    }
  });

  it("matches Nusrat's Class test 2 total on the student screen", () => {
    const student = byName(nusrat.name);
    expect(student.scores[student.scores.length - 2]).toBe(previousExam.total);
  });

  it("gives other screens a student's history by roll", () => {
    const record = studentByRoll(nusrat.roll)!;
    expect(record.name).toBe(nusrat.name);
    expect(record.history).toEqual([
      { exam: "Class test 1", score: 18, outOf: 30 },
      { exam: "Half-yearly", score: 20, outOf: 30 },
      { exam: "Class test 2", score: previousExam.total, outOf: 30 },
      { exam: "Annual", score: nusrat.total, outOf: 30 },
    ]);
    expect(studentByRoll(99)).toBeUndefined();
  });

  it("gives each support student the first topic analytics lists for them", () => {
    for (const support of supportStudents) {
      expect(byName(support.name).weakestTopic.startsWith(support.topics[0]), support.name).toBe(true);
    }
  });

  it("only uses topics from the analytics topic chart", () => {
    const names = topics.map((t) => t.name as string);
    for (const student of roster) expect(names).toContain(student.weakestTopic);
  });

  it("makes initials from the name", () => {
    expect(byName(nusrat.name).initials).toBe("NJ");
    for (const support of supportStudents) expect(byName(support.name).initials).toBe(support.initials);
  });
});

describe("roster helpers", () => {
  it("needs support means below half marks: the five analytics names", () => {
    expect(roster.filter(needsSupport).map((s) => s.name).sort()).toEqual(supportStudents.map((s) => s.name).sort());
  });

  it("improving means 3 or more points up since Class test 2", () => {
    expect(isImproving(byName(nusrat.name))).toBe(true);
    expect(isImproving(byName("Sadia Islam"))).toBe(true);
    expect(isImproving(byName("Mitu Akter"))).toBe(false);
    expect(rosterCounts).toEqual({ all: 42, support: 5, improving: 14 });
  });

  it("finds a student by name or roll", () => {
    expect(filterRoster(roster, "all", "nus").map((s) => s.name)).toEqual([nusrat.name]);
    expect(filterRoster(roster, "all", "17").map((s) => s.name)).toEqual([nusrat.name]);
    expect(filterRoster(roster, "all", "Roll 05").map((s) => s.name)).toEqual([topScorer.name]);
    expect(filterRoster(roster, "all", "  ")).toHaveLength(42);
    expect(filterRoster(roster, "support", "")).toHaveLength(5);
    expect(filterRoster(roster, "improving", "sadia").map((s) => s.name)).toEqual(["Sadia Islam"]);
  });

  it("sorts by roll, or by score from the top (ties by roll)", () => {
    const byScore = sortRoster(roster, "score");
    expect(byScore[0].name).toBe(topScorer.name);
    expect(byScore.at(-1)!.name).toBe("Tahmid Hasan");
    expect(annualScore(byScore[1])).toBeGreaterThanOrEqual(annualScore(byScore[2]));
    const tied = byScore.filter((s) => annualScore(s) === 20).map((s) => s.roll);
    expect(tied).toEqual([...tied].sort((a, b) => a - b));
    expect(sortRoster(byScore, "roll").map((s) => s.roll)).toEqual(roster.map((s) => s.roll));
  });

  it("reads ?roll= safely", () => {
    expect(parseRoll("17")).toBe(17);
    expect(parseRoll(null)).toBeNull();
    expect(parseRoll("abc")).toBeNull();
    expect(parseRoll("99")).toBeNull();
    expect(findStudent(17)?.name).toBe(nusrat.name);
    expect(findStudent(null)).toBeUndefined();
    expect(studentsHref(17)).toBe("/teacher/students/?roll=17");
    expect(studentsHref()).toBe("/teacher/students/");
  });

  it("says a change in words", () => {
    expect(changeWords(3)).toEqual({ direction: "up", words: "3 points up" });
    expect(changeWords(-1)).toEqual({ direction: "down", words: "1 point down" });
    expect(changeWords(0)).toEqual({ direction: "flat", words: "No change" });
  });

  it("gives each exam's share for the student and the class", () => {
    const history = examHistory(byName(nusrat.name));
    expect(history.map((h) => h.exam)).toEqual(sectionBTrend.map((e) => e.exam));
    expect(history.at(-1)).toEqual({ exam: "Annual", score: 22, percent: 73, classPercent: 64 });
  });

  it("offers real next steps", () => {
    expect(studentActions(byName(nusrat.name))).toEqual([
      expect.objectContaining({ label: "Open script", href: "/teacher/review/" }),
      expect.objectContaining({ label: "See as student", href: "/student/" }),
    ]);
    expect(studentActions(byName("Tahmid Hasan"))).toEqual([
      expect.objectContaining({ label: "Open in analytics", href: "/teacher/analytics/#support" }),
    ]);
    expect(studentActions(byName(topScorer.name))).toEqual([
      expect.objectContaining({ label: "Class analytics", href: "/teacher/analytics/" }),
    ]);
  });
});
