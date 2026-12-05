import { describe, expect, it } from "vitest";
import { examQuestion } from "@/data/exam-content";
import {
  examNamesBn,
  formatSentAt,
  nusratHistory,
  pointStatus,
  previousExam,
  questionHref,
  studentReasonEn,
  studentRoutes,
} from "@/data/student";

const at = (hours: number, minutes: number, day = 5) => new Date(2026, 11, day, hours, minutes).toISOString();

describe("student data", () => {
  it("links every question and tab to a real route with a trailing slash", () => {
    expect(questionHref(5)).toBe("/student/questions/5/");
    expect(studentRoutes).toEqual({
      result: "/student/",
      practice: "/student/practice/",
      me: "/student/me/",
      signIn: "/signin/",
    });
  });

  it("takes Nusrat's year from the class roster: Class test 2 = 19, Annual = 22", () => {
    expect(nusratHistory.map((h) => h.exam)).toEqual(["Class test 1", "Half-yearly", "Class test 2", "Annual"]);
    expect(nusratHistory[2].score).toBe(19);
    expect(nusratHistory[3].score).toBe(22);
    expect(nusratHistory.every((h) => h.outOf === 30)).toBe(true);
    expect(previousExam.total).toBe(19);
    expect(previousExam.name.bn).toBe("ক্লাস টেস্ট ২");
    for (const h of nusratHistory) expect(examNamesBn[h.exam]).toBeTruthy();
  });

  it("names a rubric point full, part or no marks", () => {
    expect(pointStatus({ awarded: 2, max: 2 })).toBe("full");
    expect(pointStatus({ awarded: 0.5, max: 2 })).toBe("part");
    expect(pointStatus({ awarded: 0, max: 1 })).toBe("none");
  });

  it("speaks to the student, not the teacher, in English reasons", () => {
    const [first] = examQuestion(1).rubric;
    expect(first.reason).toMatch(/your model answer/);
    expect(studentReasonEn(first)).toBe("Same meaning as the model answer.");
    const unit = examQuestion(3).rubric[1];
    expect(studentReasonEn(unit)).toBe(unit.reason);
  });

  describe("formatSentAt", () => {
    it("writes the day and the time of day in Bangla", () => {
      expect(formatSentAt(at(10, 15), "bn")).toBe("৫ ডিসেম্বর, সকাল ১০:১৫");
      expect(formatSentAt(at(20, 40, 4), "bn")).toBe("৪ ডিসেম্বর, রাত ৮:৪০");
      expect(formatSentAt(at(0, 5), "bn")).toBe("৫ ডিসেম্বর, রাত ১২:০৫");
      expect(formatSentAt(at(5, 10), "bn")).toBe("৫ ডিসেম্বর, ভোর ৫:১০");
      expect(formatSentAt(at(13, 0), "bn")).toBe("৫ ডিসেম্বর, দুপুর ১:০০");
      expect(formatSentAt(at(16, 30), "bn")).toBe("৫ ডিসেম্বর, বিকেল ৪:৩০");
      expect(formatSentAt(at(18, 45), "bn")).toBe("৫ ডিসেম্বর, সন্ধ্যা ৬:৪৫");
    });

    it("writes it in English too", () => {
      expect(formatSentAt(at(10, 15), "en")).toBe("5 December, 10:15 am");
      expect(formatSentAt(at(20, 40, 4), "en")).toBe("4 December, 8:40 pm");
      expect(formatSentAt(at(12, 0), "en")).toBe("5 December, 12:00 pm");
      expect(formatSentAt(at(0, 5), "en")).toBe("5 December, 12:05 am");
    });

    it("says nothing for a time it cannot read", () => {
      expect(formatSentAt("not a date", "bn")).toBe("");
    });
  });
});
