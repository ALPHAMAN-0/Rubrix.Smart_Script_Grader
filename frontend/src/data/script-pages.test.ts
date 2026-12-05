import { describe, expect, it } from "vitest";
import { nusrat } from "./demo";
import { examQuestion, examQuestions } from "./exam-content";
import { doubtfulWordBox as reviewDoubtBox } from "./review";
import {
  PAGE_GEOMETRY,
  SCRIPT_PAGES,
  doubtfulWordBox,
  focusWindow,
  linesFor,
  marksFor,
  scriptPage,
  type PenMark,
} from "./script-pages";

/** Page 2 as round 1 drew it (ScriptSheet's Q3_LINES). */
const ROUND_ONE_PAGE_2 = [
  { top: 70, text: "৩। নিউটনের গতির দ্বিতীয় সূত্র :", question: 3 },
  { top: 104, text: "বস্তুর ভরবেগের পরিবর্তনের হার তার উপর প্রযুক্ত", question: 3 },
  { top: 138, text: "বলের সমানুপাতিক এবং বল যেদিকে ক্রিয়া করে", question: 3 },
  { top: 172, text: "ভরবেগের পরিবর্তনও সেদিকে ঘটে।", question: 3 },
  { top: 240, text: "অর্থাৎ , F = ma", question: 3 },
  { top: 308, text: "উদাহরণ : খালি ঠেলাগাড়ি ঠেলতে কম বল লাগে,", question: 3 },
  { top: 342, text: "কিন্তু মালভর্তি ঠেলাগাড়ি ঠেলতে বেশি বল লাগে।", question: 3 },
  { top: 478, text: "৪। (ক) ভরবেগ = ভর × বেগ", question: 4 },
  { top: 512, text: "p = mv ; একক kg m/s", question: 4 },
  { top: 546, text: "(খ) m = 2 kg , v = 5 m/s", question: 4 },
  { top: 580, text: "অতএব p = 2 × 5 = 10 kg m/s", question: 4 },
];

/** The red pen on page 2 in round 1, in drawing order. */
const ROUND_ONE_PAGE_2_MARKS: PenMark[] = [
  { kind: "underline", question: 3, left: 114, top: 103, width: 190, rotate: -0.6, ink: "ballpoint" },
  { kind: "doubt", question: 3, left: 125, top: 136, width: 68, markerLeft: 189, markerTop: 96 },
  { kind: "total", question: 3, left: 8, top: 66, rotate: -6 },
  { kind: "tick", question: 3, left: 347, top: 172, rotate: 6 },
  { kind: "underline", question: 3, left: 143, top: 273, width: 64, rotate: -1 },
  { kind: "note", question: 3, text: "unit?", left: 219, top: 238, rotate: -4 },
  { kind: "underline", question: 3, left: 314, top: 375, width: 115, rotate: 0.8 },
  { kind: "note", question: 3, text: "and acceleration?", left: 310, top: 374, rotate: 2 },
  { kind: "point", question: 3, point: 1, top: 172 },
  { kind: "point", question: 3, point: 2, top: 240 },
  { kind: "point", question: 3, point: 3, top: 342 },
];

const graphemes = (text: string) => [...new Intl.Segmenter("bn", { granularity: "grapheme" }).segment(text)].length;
/** Her words without the spaces she leaves before punctuation ("অর্থাৎ , F" reads "অর্থাৎ, F"). */
const tidy = (text: string) => text.replace(/\s+([,:;।])/g, "$1").replace(/\s+/g, " ");
const written = (question: number) => tidy(linesFor(question).map((l) => l.text).join(" "));

describe("SCRIPT_PAGES", () => {
  it("has Nusrat's four pages, in order", () => {
    expect(SCRIPT_PAGES.map((p) => p.number)).toEqual([1, 2, 3, 4]);
    expect(SCRIPT_PAGES).toHaveLength(nusrat.pages);
    expect(scriptPage(3).number).toBe(3);
    expect(() => scriptPage(5 as never)).toThrow(/page 5/i);
  });

  it("keeps the round 1 sheet geometry", () => {
    expect(PAGE_GEOMETRY).toMatchObject({ width: 560, height: 744, firstRule: 100, ruleGap: 34, marginX: 72, textX: 84 });
  });

  it("puts Q1 and Q2 on page 1, Q3 and Q4 on page 2, Q4 and Q5 on page 3, Q6 on page 4", () => {
    const questionsOn = (n: 1 | 2 | 3 | 4) => [...new Set(scriptPage(n).lines.map((l) => l.question))];
    expect(questionsOn(1)).toEqual([1, 2]);
    expect(questionsOn(2)).toEqual([3, 4]);
    expect(questionsOn(3)).toEqual([4, 5]);
    expect(questionsOn(4)).toEqual([6]);
    for (const q of examQuestions) {
      expect([...new Set(linesFor(q.number).map((l) => l.page))]).toEqual(q.pages);
    }
  });

  it("keeps page 2 exactly as round 1 wrote it", () => {
    expect(scriptPage(2).lines).toEqual(ROUND_ONE_PAGE_2);
  });

  it("keeps page 2's red pen for question 3 exactly where round 1 drew it", () => {
    expect(marksFor(2, 3)).toEqual(ROUND_ONE_PAGE_2_MARKS);
  });

  it("writes every line on a ruled line, top to bottom", () => {
    for (const page of SCRIPT_PAGES) {
      const tops = page.lines.map((l) => l.top);
      expect(tops).toEqual([...tops].sort((a, b) => a - b));
      expect(new Set(tops).size).toBe(tops.length);
      for (const top of tops) {
        expect((top - 70) % PAGE_GEOMETRY.ruleGap).toBe(0);
        expect(top).toBeGreaterThanOrEqual(70);
        expect(top + 31).toBeLessThan(PAGE_GEOMETRY.height);
      }
    }
  });

  it("keeps every line inside the page (Atma 22px, about 11px a letter, under 440px)", () => {
    for (const page of SCRIPT_PAGES) {
      for (const line of page.lines) {
        expect(graphemes(line.text) * 11, line.text).toBeLessThanOrEqual(440);
        expect(line.text.length, line.text).toBeLessThanOrEqual(48);
      }
    }
  });

  it("starts question 4 on page 2 and finishes it on page 3", () => {
    const q4 = linesFor(4);
    expect(q4[0]).toMatchObject({ page: 2, text: "৪। (ক) ভরবেগ = ভর × বেগ" });
    expect(q4.filter((l) => l.page === 3).length).toBeGreaterThan(0);
    expect(written(4)).toContain("∴ F = 20 N");
  });

  it("writes each rubric quote in Nusrat's own words", () => {
    for (const q of examQuestions) {
      for (const p of q.rubric) {
        for (const part of p.quote.split(" … ")) expect(written(q.number), `Q${q.number} point ${p.id}`).toContain(tidy(part));
      }
    }
  });

  it("matches what each answer's notes say she wrote", () => {
    expect(written(1)).toContain("m/s");
    expect(written(2)).toContain("= 12 ÷ 5");
    expect(written(5)).toMatch(/স্থিতি ঘর্ষণ.*পিছলানো ঘর্ষণ/);
    expect(written(5)).not.toMatch(/আবর্ত|প্রবাহী/);
    expect(written(6)).not.toMatch(/বিভব/);
  });
});

const all = SCRIPT_PAGES.flatMap((page) => page.marks.map((mark) => ({ page: page.number, mark })));

describe("red pen marks", () => {

  it("gives every question one circled total and one mark per rubric point", () => {
    for (const q of examQuestions) {
      const mine = all.filter((m) => m.mark.question === q.number);
      expect(mine.filter((m) => m.mark.kind === "total")).toHaveLength(1);
      const points = mine.flatMap((m) => (m.mark.kind === "point" ? [m.mark.point] : []));
      expect(points.sort()).toEqual(q.rubric.map((p) => p.id));
      for (const m of mine) expect(q.pages).toContain(m.page);
    }
  });

  it("flags each doubtful word once, on a line that has the word", () => {
    for (const q of examQuestions) {
      const doubts = all.filter((m) => m.mark.question === q.number && m.mark.kind === "doubt");
      expect(doubts).toHaveLength(q.doubtfulWord ? 1 : 0);
      if (!q.doubtfulWord) continue;
      const { page, mark } = doubts[0];
      const line = scriptPage(page).lines.find((l) => l.top < mark.top && mark.top - l.top <= 34)!;
      expect(line.text).toContain(q.doubtfulWord.word);
    }
  });

  it("keeps every mark on the page", () => {
    for (const { mark } of all) {
      expect(mark.top).toBeGreaterThanOrEqual(0);
      expect(mark.top).toBeLessThan(PAGE_GEOMETRY.height);
      if ("left" in mark && mark.left !== undefined) {
        expect(mark.left).toBeGreaterThanOrEqual(0);
        expect(mark.left).toBeLessThan(PAGE_GEOMETRY.width);
      }
    }
  });

  it("keeps a question's marks inside the window its answer is cropped to", () => {
    for (const { page, mark } of all) {
      const window = focusWindow(page, mark.question)!;
      expect(mark.top, `${mark.kind} for Q${mark.question} on page ${page}`).toBeGreaterThanOrEqual(window.top);
      expect(mark.top + 36).toBeLessThanOrEqual(window.bottom);
    }
  });

  it("writes short red-pen notes", () => {
    for (const { mark } of all) if (mark.kind === "note") expect(mark.text.length).toBeLessThanOrEqual(18);
  });
});

describe("helpers", () => {
  it("crops question 3 to the 430px of round 1's answer preview", () => {
    expect(focusWindow(2, 3)).toEqual({ top: 0, bottom: 430 });
  });

  it("starts the window just above a question that begins lower down", () => {
    const first = linesFor(5)[0];
    expect(focusWindow(3, 5)).toEqual({ top: first.top - 70, bottom: linesFor(5).at(-1)!.top + 88 });
  });

  it("has no window for a question that is not on the page", () => {
    expect(focusWindow(1, 6)).toBeNull();
  });

  it("gives the review screen's box around question 3's doubtful word", () => {
    expect(doubtfulWordBox(3)).toEqual({ page: 2, ...reviewDoubtBox });
    expect(doubtfulWordBox(5)).toMatchObject({ page: 3, height: 40 });
    expect(doubtfulWordBox(1)).toBeNull();
  });

  it("lists a question's lines across pages", () => {
    expect(linesFor(3)).toHaveLength(7);
    expect(linesFor(4).map((l) => l.page)).toEqual([2, 2, 2, 2, 3, 3, 3]);
    expect(linesFor(9)).toEqual([]);
  });

  it("sends question 4's total to the page where the answer ends", () => {
    const total = all.find((m) => m.mark.question === 4 && m.mark.kind === "total")!;
    expect(total.page).toBe(examQuestion(4).pages.at(-1));
  });
});
