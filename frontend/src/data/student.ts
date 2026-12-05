// Data used only by the student screens (07 Result, 08 Feedback, 15 Practice, 16 Profile).
// Shared numbers (marks, names, rubric) come from ./demo, ./exam-content and ./students.

import { annualExam, nusrat, q3, teacher, type RubricPoint } from "./demo";
import { studentByRoll } from "./students";
import { toBanglaDigits } from "@/lib/marks";

export type StudentLanguage = "bn" | "en";

export const studentRoutes = {
  result: "/student/",
  practice: "/student/practice/",
  me: "/student/me/",
  signIn: "/signin/",
} as const;

/** Every question of the paper has its own feedback page. */
export const questionHref = (n: number) => `/student/questions/${n}/`;

export const studentClass = {
  bn: "নবম শ্রেণি, শাখা খ",
  en: `${annualExam.classLabel}, Section ${nusrat.section}`,
} as const;

export const subject = { bn: "পদার্থবিজ্ঞান", en: annualExam.subject } as const;

/** Results went out on Friday, 4 December 2026. */
export const resultRelease = { day: 4, month: { bn: "ডিসেম্বর", en: "December" } } as const;

/** The year's exams in Bangla, keyed by the roster's English names. */
export const examNamesBn: Record<string, string> = {
  "Class test 1": "ক্লাস টেস্ট ১",
  "Half-yearly": "অর্ধবার্ষিক",
  "Class test 2": "ক্লাস টেস্ট ২",
  Annual: "বার্ষিক",
};

/** Nusrat's marks in every exam this year, oldest first, from the class roster. */
export const nusratHistory = studentByRoll(nusrat.roll)?.history ?? [];

const previous = nusratHistory[nusratHistory.length - 2];

/** Nusrat's total in the exam before this one, for the trend line. */
export const previousExam = {
  name: { bn: examNamesBn[previous.exam], en: previous.exam },
  total: previous.score,
} as const;

export const teacherBn = {
  initials: "শি",
  /** How students address her: "শিরিন ম্যাডাম". */
  address: `${teacher.nameBn.split(" ")[0]} ম্যাডাম`,
} as const;

/** The practice set the teacher sent after the exam. */
export const practiceSet = { questions: 5, minutes: 15, topic: { bn: "নিউটনের গতিসূত্র", en: q3.topic } } as const;

/** Row notes in English, by question number (the Bangla ones are in demo.ts). */
export const answerNotesEn: Record<number, string> = {
  1: "Full marks",
  2: "One mistake finding the slope",
  3: "Left out the unit of force",
  4: "Right method, one step missing",
  5: "Wrote two of the four types",
  6: "Definition right, example incomplete",
};

/** Letter grade on the Bangladesh secondary scale (SSC). */
export function gradeFor(percent: number): string {
  if (percent >= 80) return "A+";
  if (percent >= 70) return "A";
  if (percent >= 60) return "A-";
  if (percent >= 50) return "B";
  if (percent >= 40) return "C";
  if (percent >= 33) return "D";
  return "F";
}

export type PointStatus = "full" | "part" | "none";

export function pointStatus(point: Pick<RubricPoint, "awarded" | "max">): PointStatus {
  if (point.awarded >= point.max) return "full";
  return point.awarded > 0 ? "part" : "none";
}

/**
 * The English rubric reasons are written for the teacher ("your model answer"
 * is the teacher's). The student reads them about "the" model answer.
 */
export function studentReasonEn(point: Pick<RubricPoint, "reason">): string {
  return /^Same meaning as your model answer\b/.test(point.reason) ? "Same meaning as the model answer." : point.reason;
}

/** Nusrat's practice answers (STORE_KEYS.practice): option index or typed number, by question id. */
export interface PracticeState {
  answers: Record<number, string>;
  submitted: boolean;
}

export const EMPTY_PRACTICE: PracticeState = { answers: {}, submitted: false };

/**
 * A question Nusrat wrote to her teacher about her marks (STORE_KEYS.messages).
 * The demo has no server: it stays in this browser.
 */
export interface StudentMessage {
  /** The exam question it is about, 1 to 6. */
  question: number;
  text: string;
  /** When she pressed send, as an ISO date. */
  sentAt: string;
}

export const NO_MESSAGES: StudentMessage[] = [];

const MONTHS = {
  bn: ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
} as const;

/** Bangla names the part of the day before the clock time: ভোর, সকাল, দুপুর, বিকেল, সন্ধ্যা, রাত. */
function partOfDayBn(hours: number): string {
  if (hours >= 4 && hours < 6) return "ভোর";
  if (hours >= 6 && hours < 12) return "সকাল";
  if (hours >= 12 && hours < 15) return "দুপুর";
  if (hours >= 15 && hours < 18) return "বিকেল";
  if (hours >= 18 && hours < 20) return "সন্ধ্যা";
  return "রাত";
}

/** "৫ ডিসেম্বর, সকাল ১০:১৫" or "5 December, 10:15 am", in this browser's time zone. */
export function formatSentAt(iso: string, lang: StudentLanguage): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const hours = date.getHours();
  const clock = `${hours % 12 || 12}:${String(date.getMinutes()).padStart(2, "0")}`;
  const day = `${date.getDate()} ${MONTHS[lang][date.getMonth()]}`;
  if (lang === "en") return `${day}, ${clock} ${hours < 12 ? "am" : "pm"}`;
  return toBanglaDigits(`${day}, ${partOfDayBn(hours)} ${clock}`);
}
