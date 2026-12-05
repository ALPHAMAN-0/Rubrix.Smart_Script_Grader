// Nusrat's four handwritten pages and the teacher's red pen on them, in the
// design's pixels on a 560 × 744 ruled page (see ScriptSheet). Page 2 is exactly
// the page drawn in round 1 ("05 Script Review"). Line widths were measured in
// Atma 22px: the longest line is about 346px, so it ends near x 430, clear of
// the point marks at x 472.

export const PAGE_GEOMETRY = {
  width: 560,
  height: 744,
  /** Ruled lines every 34px from y 100. */
  firstRule: 100,
  ruleGap: 34,
  rules: 19,
  /** The red margin line. */
  marginX: 72,
  /** Where the handwriting starts. */
  textX: 84,
  /** Top of the first written line; later lines are 34px apart. */
  firstLine: 70,
  /** Where the per-point marks sit by default. */
  pointX: 472,
} as const;

export type PageNumber = 1 | 2 | 3 | 4;

export interface ScriptLine {
  top: number;
  text: string;
  /** The question this line answers. */
  question: number;
  /** Bangla unless marked English (drawn in Kalam instead of Atma). */
  lang?: "bn" | "en";
}

interface Placed {
  left: number;
  top: number;
  rotate?: number;
}

/** The circled total in the margin; its value comes from the question's live marks. */
export interface TotalMark extends Placed {
  kind: "total";
  question: number;
}
export interface TickMark extends Placed {
  kind: "tick";
  question: number;
}
/** A red pen underline, or the student's own blue one (`ink: "ballpoint"`, always shown). */
export interface UnderlineMark extends Placed {
  kind: "underline";
  question: number;
  width: number;
  ink?: "pen" | "ballpoint";
}
/** A few words in red pen, like "unit?". */
export interface NoteMark extends Placed {
  kind: "note";
  question: number;
  text: string;
}
/** The numbered chip and "+value" for one rubric point; the value comes from live marks. */
export interface PointMark {
  kind: "point";
  question: number;
  /** Rubric point id. */
  point: number;
  top: number;
  /** Defaults to PAGE_GEOMETRY.pointX. */
  left?: number;
}
/** The amber dashed line under a word Rubrix could not read for sure, and its "?" marker. */
export interface DoubtMark {
  kind: "doubt";
  question: number;
  left: number;
  top: number;
  width: number;
  markerLeft: number;
  markerTop: number;
}

export type PenMark = TotalMark | TickMark | UnderlineMark | NoteMark | PointMark | DoubtMark;

export interface ScriptPage {
  number: PageNumber;
  lines: ScriptLine[];
  marks: PenMark[];
}

/** Line tops: 70, 104, 138 … in 34px steps. */
const at = (row: number) => PAGE_GEOMETRY.firstLine + row * PAGE_GEOMETRY.ruleGap;

const line = (question: number, row: number, text: string): ScriptLine => ({ top: at(row), text, question });

export const SCRIPT_PAGES: ScriptPage[] = [
  {
    number: 1,
    lines: [
      line(1, 0, "১। বেগ : সময়ের সাথে বস্তুর সরণের হারকে"),
      line(1, 1, "বেগ বলে। বেগ একটি ভেক্টর রাশি, কারণ"),
      line(1, 2, "এর মান ও দিক দুটোই আছে।"),
      line(1, 3, "বেগ = সরণ ÷ সময় , v = s / t"),
      line(1, 4, "বেগের এসআই একক মিটার/সেকেন্ড (m/s)।"),
      line(2, 6, "২। (ক) বেগ-সময় লেখচিত্রের ঢাল ত্বরণ"),
      line(2, 7, "নির্দেশ করে।"),
      line(2, 8, "(খ) লেখচিত্র থেকে, t = 0 s এ u = 2 m/s"),
      line(2, 9, "এবং t = 5 s এ v = 12 m/s"),
      line(2, 10, "ত্বরণ, a = ঢাল = বেগ ÷ সময়"),
      line(2, 11, "= 12 ÷ 5"),
      line(2, 12, "= 2.4 m/s²"),
    ],
    marks: [
      { kind: "total", question: 1, left: 8, top: 66, rotate: -6 },
      { kind: "tick", question: 1, left: 303, top: 138, rotate: 6 },
      { kind: "tick", question: 1, left: 421, top: 206, rotate: 4 },
      { kind: "point", question: 1, point: 1, top: 104 },
      { kind: "point", question: 1, point: 2, top: 138 },
      { kind: "point", question: 1, point: 3, top: 206 },

      { kind: "total", question: 2, left: 8, top: 270, rotate: -4 },
      { kind: "tick", question: 2, left: 185, top: 308, rotate: 6 },
      { kind: "tick", question: 2, left: 285, top: 376, rotate: 4 },
      { kind: "underline", question: 2, left: 96, top: 471, width: 22, rotate: -1 },
      { kind: "note", question: 2, text: "v − u?", left: 160, top: 440, rotate: -4 },
      { kind: "point", question: 2, point: 1, top: 308 },
      { kind: "point", question: 2, point: 2, top: 376 },
      { kind: "point", question: 2, point: 3, top: 444 },
      { kind: "point", question: 2, point: 4, top: 478 },
    ],
  },
  {
    number: 2,
    lines: [
      line(3, 0, "৩। নিউটনের গতির দ্বিতীয় সূত্র :"),
      line(3, 1, "বস্তুর ভরবেগের পরিবর্তনের হার তার উপর প্রযুক্ত"),
      line(3, 2, "বলের সমানুপাতিক এবং বল যেদিকে ক্রিয়া করে"),
      line(3, 3, "ভরবেগের পরিবর্তনও সেদিকে ঘটে।"),
      line(3, 5, "অর্থাৎ , F = ma"),
      line(3, 7, "উদাহরণ : খালি ঠেলাগাড়ি ঠেলতে কম বল লাগে,"),
      line(3, 8, "কিন্তু মালভর্তি ঠেলাগাড়ি ঠেলতে বেশি বল লাগে।"),
      line(4, 12, "৪। (ক) ভরবেগ = ভর × বেগ"),
      line(4, 13, "p = mv ; একক kg m/s"),
      line(4, 14, "(খ) m = 2 kg , v = 5 m/s"),
      line(4, 15, "অতএব p = 2 × 5 = 10 kg m/s"),
    ],
    marks: [
      // Round 1's page, unchanged.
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

      // Question 4's first points: shown when the page is not focused on question 3.
      { kind: "tick", question: 4, left: 314, top: 580, rotate: 6 },
      { kind: "point", question: 4, point: 1, top: 478 },
      { kind: "point", question: 4, point: 2, top: 512 },
      { kind: "point", question: 4, point: 3, top: 580 },
    ],
  },
  {
    number: 3,
    lines: [
      line(4, 0, "(গ) গড় বল, F = ভরবেগের পরিবর্তন ÷ সময়"),
      line(4, 1, "F = 10 ÷ 0.5"),
      line(4, 2, "∴ F = 20 N"),
      line(5, 4, "৫। দুটি তল একটির উপর দিয়ে আরেকটি চলতে"),
      line(5, 5, "চাইলে স্পর্শতলে গতির বিপরীতে যে বাধা"),
      line(5, 6, "তৈরি হয়, তাকে ঘর্ষণ বলে।"),
      line(5, 7, "ঘর্ষণের প্রকারভেদ :"),
      line(5, 8, "(i) স্থিতি ঘর্ষণ"),
      line(5, 9, "(ii) পিছলানো ঘর্ষণ"),
      line(5, 10, "উদাহরণ : মেঝেতে রাখা ভারী বাক্স ঠেললেও"),
      line(5, 11, "নড়ে না, এটি স্থিতি ঘর্ষণ।"),
    ],
    marks: [
      { kind: "underline", question: 4, left: 111, top: 131, width: 24, rotate: -1 },
      { kind: "note", question: 4, text: "Δp?", left: 190, top: 100, rotate: -4 },
      { kind: "tick", question: 4, left: 178, top: 138, rotate: 6 },
      { kind: "total", question: 4, left: 8, top: 134, rotate: -7 },
      { kind: "point", question: 4, point: 4, top: 104 },
      { kind: "point", question: 4, point: 5, top: 138 },

      { kind: "doubt", question: 5, left: 115, top: 408, width: 70, markerLeft: 181, markerTop: 368 },
      { kind: "total", question: 5, left: 8, top: 202, rotate: -5 },
      { kind: "tick", question: 5, left: 284, top: 274, rotate: 6 },
      { kind: "note", question: 5, text: "4 types?", left: 250, top: 356, rotate: -4 },
      { kind: "tick", question: 5, left: 269, top: 444, rotate: 4 },
      { kind: "point", question: 5, point: 1, top: 274 },
      { kind: "point", question: 5, point: 2, top: 376 },
      { kind: "point", question: 5, point: 3, top: 444 },
    ],
  },
  {
    number: 4,
    lines: [
      line(6, 0, "৬। কাজ : বল প্রয়োগের ফলে বস্তুর বলের"),
      line(6, 1, "দিকে সরণ হলে, বল ও সরণের গুণফলকে"),
      line(6, 2, "কাজ বলে। W = F × s"),
      line(6, 3, "শক্তি : কাজ করার সামর্থ্যকে শক্তি বলে।"),
      line(6, 4, "কাজ ও শক্তির একক জুল (J)।"),
      line(6, 5, "১ J = ১ N × ১ m"),
      line(6, 7, "উদাহরণ : একটি বই মেঝে থেকে তুলে"),
      line(6, 8, "টেবিলের উপর রাখলে কাজ হয়।"),
    ],
    marks: [
      { kind: "total", question: 6, left: 8, top: 66, rotate: -6 },
      { kind: "tick", question: 6, left: 250, top: 138, rotate: 6 },
      { kind: "tick", question: 6, left: 377, top: 172, rotate: 4 },
      { kind: "tick", question: 6, left: 317, top: 206, rotate: 6 },
      { kind: "underline", question: 6, left: 244, top: 375, width: 73, rotate: 0.8 },
      { kind: "note", question: 6, text: "which energy?", left: 240, top: 374, rotate: 2 },
      { kind: "point", question: 6, point: 1, top: 138 },
      { kind: "point", question: 6, point: 2, top: 172 },
      { kind: "point", question: 6, point: 3, top: 206 },
      { kind: "point", question: 6, point: 4, top: 308 },
      { kind: "point", question: 6, point: 5, top: 342 },
    ],
  },
];

export function scriptPage(number: PageNumber): ScriptPage {
  const page = SCRIPT_PAGES.find((p) => p.number === number);
  if (!page) throw new Error(`Nusrat's script has no page ${number}.`);
  return page;
}

/** A question's handwritten lines across every page, in reading order. */
export function linesFor(question: number): (ScriptLine & { page: PageNumber })[] {
  return SCRIPT_PAGES.flatMap((p) => p.lines.filter((l) => l.question === question).map((l) => ({ ...l, page: p.number })));
}

/** The red pen for one question on one page, in drawing order. */
export function marksFor(page: PageNumber, question: number): PenMark[] {
  return scriptPage(page).marks.filter((m) => m.question === question);
}

/** Space kept above a question's first line and below its last when an answer is cropped. */
const WINDOW_ABOVE = 70;
const WINDOW_BELOW = 88;

/**
 * The part of a page that shows one question's answer, in design pixels:
 * question 3 on page 2 gives { top: 0, bottom: 430 }, round 1's preview.
 * Null when the question has no lines on that page.
 */
export function focusWindow(page: PageNumber, question: number): { top: number; bottom: number } | null {
  const lines = scriptPage(page).lines.filter((l) => l.question === question);
  if (lines.length === 0) return null;
  return {
    top: Math.max(0, lines[0].top - WINDOW_ABOVE),
    bottom: Math.min(PAGE_GEOMETRY.height, lines[lines.length - 1].top + WINDOW_BELOW),
  };
}

/** The box the review screen draws around a doubtful word, or null if the question has none. */
export function doubtfulWordBox(question: number): { page: PageNumber; left: number; top: number; width: number; height: number } | null {
  for (const page of SCRIPT_PAGES) {
    const doubt = page.marks.find((m): m is DoubtMark => m.kind === "doubt" && m.question === question);
    if (doubt) return { page: page.number, left: doubt.left - 9, top: doubt.top - 36, width: doubt.width + 18, height: 40 };
  }
  return null;
}
