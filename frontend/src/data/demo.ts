// Sample data shared by every screen. All names are fictional.
// src/data/demo.test.ts keeps the numbers on different screens in agreement.

export const school = { name: "Demo High School", initials: "DH", workspace: "Teacher workspace" } as const;

export const teacher = {
  name: "Shirin Akhter",
  firstName: "Shirin",
  initials: "SA",
  subject: "Physics",
  classLabel: "Class 9",
  nameBn: "শিরিন আক্তার",
} as const;

export const annualExam = {
  name: "Annual exam",
  subject: "Physics",
  classLabel: "Class 9",
  section: "B",
  scripts: 42,
  fullMarks: 30,
  passMark: 10,
} as const;

export const nusrat = {
  name: "Nusrat Jahan",
  nameBn: "নুসরাত জাহান",
  initialBn: "নু",
  roll: 17,
  section: "B",
  total: 22,
  pages: 4,
  scriptNumber: 18,
} as const;

export type AnswerState = "approved" | "reviewing" | "marked" | "check";

export interface Answer {
  number: number;
  title: string;
  titleBn: string;
  noteBn: string;
  awarded: number;
  max: number;
  state: AnswerState;
}

export const nusratAnswers: Answer[] = [
  { number: 1, title: "Velocity and its unit", titleBn: "বেগ ও এর একক", noteBn: "পূর্ণ নম্বর পেয়েছ", awarded: 3, max: 3, state: "approved" },
  { number: 2, title: "Acceleration from a graph", titleBn: "লেখচিত্র থেকে ত্বরণ", noteBn: "ঢাল বের করতে একটি ভুল", awarded: 3, max: 4, state: "approved" },
  { number: 3, title: "Newton's second law", titleBn: "নিউটনের গতির দ্বিতীয় সূত্র", noteBn: "বলের একক লেখোনি", awarded: 3.5, max: 5, state: "reviewing" },
  { number: 4, title: "Momentum problem", titleBn: "ভরবেগের অঙ্ক", noteBn: "পদ্ধতি ঠিক, একটি ধাপ বাদ", awarded: 5, max: 6, state: "marked" },
  { number: 5, title: "Friction and its types", titleBn: "ঘর্ষণ ও এর প্রকারভেদ", noteBn: "চারটির মধ্যে দুটি ধরন লিখেছ", awarded: 2.5, max: 5, state: "check" },
  { number: 6, title: "Work and energy", titleBn: "কাজ ও শক্তি", noteBn: "সংজ্ঞা ঠিক, উদাহরণ অসম্পূর্ণ", awarded: 5, max: 7, state: "marked" },
];

export const q3 = {
  number: 3,
  topic: "Newton's laws",
  topicLong: "Newton's laws of motion",
  questionBn: "নিউটনের গতির দ্বিতীয় সূত্রটি বিবৃত কর এবং একটি উদাহরণ দাও।",
  questionEn: "State Newton's second law of motion and give an example.",
  modelAnswerBn:
    "কোনো বস্তুর ভরবেগের পরিবর্তনের হার তার উপর প্রযুক্ত বলের সমানুপাতিক এবং বল যেদিকে ক্রিয়া করে ভরবেগের পরিবর্তনও সেদিকে ঘটে। গাণিতিক রূপ F = ma, বলের একক নিউটন (N)। উদাহরণ: একই বল প্রয়োগ করলে খালি ঠেলাগাড়ির ত্বরণ মালভর্তি ঠেলাগাড়ির চেয়ে বেশি হয়।",
  feedbackBn:
    "সূত্রটি ঠিকভাবে লিখেছ। বলের একক নিউটন (N) লিখতে ভুলে গেছ। উদাহরণে বলো, একই বল দিলে ভারী গাড়ির ত্বরণ কম হয়।",
  feedbackEn:
    "You stated the law correctly, but forgot the unit of force, newton (N). In your example, say that the same force gives a heavier cart less acceleration.",
  rememberBn: "বলের একক নিউটন (N)। ১ N = ১ kg m/s²",
  handwritingConfidence: 94,
  meaningMatch: 0.86,
  doubtfulWord: { word: "ভরবেগের", confidence: 71 },
} as const;

export interface RubricPoint {
  id: number;
  title: string;
  /** Short wording for small cards. */
  short: string;
  titleBn: string;
  reason: string;
  reasonBn: string;
  quote: string;
  acceptWords: string[];
  awarded: number;
  max: number;
}

export const q3Rubric: RubricPoint[] = [
  {
    id: 1,
    title: "States the law, including the direction of the force",
    short: "States the law",
    titleBn: "সূত্রের বিবৃতি, বলের দিকসহ",
    reason: "Same meaning as your model answer (match 0.91).",
    reasonBn: "সূত্রটি ঠিকভাবে লিখেছ, বলের দিকও বলেছ।",
    quote: "বস্তুর ভরবেগের পরিবর্তনের হার … সমানুপাতিক",
    acceptWords: ["ভরবেগের পরিবর্তনের হার", "rate of change of momentum", "proportional"],
    awarded: 2,
    max: 2,
  },
  {
    id: 2,
    title: "Writes F = ma and the unit of force",
    short: "F = ma and its unit",
    titleBn: "F = ma এবং বলের একক",
    reason: "The formula is right. The unit, newton (N), is missing.",
    reasonBn: "সূত্র ঠিক আছে, কিন্তু বলের একক নিউটন (N) লেখোনি।",
    quote: "অর্থাৎ, F = ma",
    acceptWords: ["F = ma", "নিউটন (N)"],
    awarded: 0.5,
    max: 1,
  },
  {
    id: 3,
    title: "Gives an everyday example linked to acceleration",
    short: "Example linked to acceleration",
    titleBn: "ত্বরণের সাথে যুক্ত উদাহরণ",
    reason: "A correct example, but it never says how the force changes the acceleration.",
    reasonBn: "উদাহরণ ঠিক, কিন্তু বল কীভাবে ত্বরণ বদলায় তা বলোনি।",
    quote: "মালভর্তি ঠেলাগাড়ি ঠেলতে বেশি বল লাগে",
    acceptWords: ["ত্বরণ", "acceleration"],
    awarded: 1,
    max: 2,
  },
];

/** Section B, Annual exam, out of 30. Bands 1 / 4 / 12 / 18 / 7, average 64%. */
export const classScores: number[] = [
  8, 11, 12, 13, 14,
  15, 15, 16, 16, 16, 17, 17, 17, 18, 18, 19, 19,
  20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 21, 21, 21, 21, 22, 22,
  25, 25, 25, 25, 25, 25, 27,
];

export const scoreBandRanges = [
  { label: "0–9", min: 0, max: 9 },
  { label: "10–14", min: 10, max: 14 },
  { label: "15–19", min: 15, max: 19 },
  { label: "20–24", min: 20, max: 24 },
  { label: "25–30", min: 25, max: 30 },
] as const;

export const topScorer = { name: "Raisa Kabir", roll: 5, score: 27 } as const;

export const sectionBTrend = [
  { exam: "Class test 1", percent: 52 },
  { exam: "Half-yearly", percent: 56 },
  { exam: "Class test 2", percent: 58 },
  { exam: "Annual", percent: 64 },
] as const;

export const topics = [
  { name: "Newton's laws of motion", percent: 48 },
  { name: "Units and measurement", percent: 55 },
  { name: "Friction", percent: 59 },
  { name: "Motion graphs", percent: 61 },
  { name: "Momentum", percent: 69 },
  { name: "Work and energy", percent: 74 },
] as const;

/** An analytics topic, by its name: links exam questions and practice sets to the topic chart. */
export type TopicId = (typeof topics)[number]["name"];

export const lostMarkReasons = [
  { reason: "Left out the unit of force (newton, N)", scripts: 31 },
  { reason: "Example not linked to acceleration", scripts: 24 },
  { reason: "Mixed up mass and weight", scripts: 9 },
] as const;

export const supportStudents = [
  { name: "Tahmid Hasan", initials: "TH", roll: 9, score: 8, topics: ["Newton's laws", "Units"], change: -3 },
  { name: "Mitu Akter", initials: "MA", roll: 27, score: 11, topics: ["Motion graphs", "Newton's laws"], change: 1 },
  { name: "Rashed Karim", initials: "RK", roll: 33, score: 12, topics: ["Friction", "Momentum"], change: -2 },
  { name: "Sadia Islam", initials: "SI", roll: 23, score: 13, topics: ["Newton's laws"], change: 4 },
  { name: "Nayeem Hossain", initials: "NH", roll: 38, score: 14, topics: ["Work and energy", "Units"], change: 0 },
] as const;

export const dashboardPipeline = [
  { key: "uploaded", label: "Uploaded", count: 42, tone: "sky" },
  { key: "cleaned", label: "Cleaned", count: 42, tone: "teal" },
  { key: "read", label: "Read", count: 42, tone: "sun" },
  { key: "marked", label: "Marked by Rubrix", count: 40, tone: "berry" },
  { key: "approved", label: "Approved by you", count: 26, tone: "pen" },
  { key: "released", label: "Released", count: 0, tone: "ok" },
] as const;

export type ExamStage = "review" | "reading" | "released" | "draft";

export interface TeacherExam {
  name: string;
  meta: string;
  uploaded: number;
  total: number;
  stage: ExamStage;
  stageLabel: string;
  /** Class average in percent; null until marks exist. */
  average: number | null;
  updated: string;
}

export const teacherExams: TeacherExam[] = [
  { name: "Annual exam", meta: "Physics · Class 9, Section B", uploaded: 42, total: 42, stage: "review", stageLabel: "In review · 16 left", average: 64, updated: "Today" },
  { name: "Annual exam", meta: "Physics · Class 9, Section A", uploaded: 18, total: 40, stage: "reading", stageLabel: "Reading scripts", average: null, updated: "Today" },
  { name: "Class test 3", meta: "Physics · Class 10, Section A", uploaded: 38, total: 38, stage: "released", stageLabel: "Results released", average: 71, updated: "28 Nov" },
  { name: "Class test 2", meta: "Physics · Class 9, Section B", uploaded: 41, total: 42, stage: "released", stageLabel: "Results released", average: 58, updated: "12 Nov" },
  { name: "Model test", meta: "Higher Math · Class 10, Section A", uploaded: 0, total: 36, stage: "draft", stageLabel: "Rubric draft", average: null, updated: "2 Dec" },
];

export type UploadGroup = "ready" | "progress" | "attention";

export interface UploadedScript {
  name: string;
  roll: number | null;
  pages: number;
  cleanup: string;
  read: string;
  status: string;
  group: UploadGroup;
}

const ready = (name: string, roll: number, pages: number, cleanup: string, read: string): UploadedScript => ({
  name, roll, pages, cleanup, read, status: "Ready to mark", group: "ready",
});

/** Section A, Annual exam: 19 scripts from 18 named students and one with no roll number. */
export const uploadBatch: UploadedScript[] = [
  ready("Afsana Mimi", 1, 4, "Straightened 2°, shadow removed", "96% sure"),
  ready("Rakibul Hasan", 2, 4, "Shadow removed", "93% sure"),
  ready("Jannatul Ferdous", 3, 5, "Straightened 5°, split into pages", "91% sure"),
  { name: "Mahin Chowdhury", roll: 4, pages: 4, cleanup: "Cleaning page 3 of 4", read: "—", status: "Cleaning", group: "progress" },
  { name: "Tasnim Rahman", roll: 5, pages: 4, cleanup: "Done", read: "Reading page 2 of 4", status: "Reading handwriting", group: "progress" },
  { name: "Arnob Das", roll: 9, pages: 4, cleanup: "Page 3 too blurry", read: "—", status: "Needs a clearer photo", group: "attention" },
  { name: "Unmatched script", roll: null, pages: 3, cleanup: "Straightened 1°", read: "89% sure", status: "Roll number not found", group: "attention" },
  ready("Sabbir Ahmed", 12, 4, "Shadow removed", "95% sure"),
  ready("Farzana Haque", 6, 4, "Shadow removed", "94% sure"),
  ready("Tanvir Islam", 7, 4, "Straightened 3°", "92% sure"),
  ready("Maliha Sultana", 8, 4, "Shadow removed", "97% sure"),
  ready("Rafiul Karim", 10, 5, "Split into pages", "90% sure"),
  ready("Nabila Chowdhury", 11, 4, "Straightened 2°", "95% sure"),
  ready("Shuvo Saha", 13, 4, "Shadow removed", "93% sure"),
  ready("Tahsin Ahmed", 14, 4, "Straightened 4°, shadow removed", "91% sure"),
  ready("Riya Sarkar", 15, 4, "Shadow removed", "96% sure"),
  ready("Ayaan Kabir", 16, 4, "Straightened 1°", "94% sure"),
  ready("Mehnaz Hossain", 17, 4, "Shadow removed", "92% sure"),
  ready("Fahim Uddin", 18, 4, "Straightened 2°", "95% sure"),
];

export const sectionA = { label: "Class 9, Section A", students: 40 } as const;
