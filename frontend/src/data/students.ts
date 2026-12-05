// The Section B roster for the Students screen. All names are fictional.
// src/components/students/roster.test.ts keeps it in agreement with ./demo:
// the annual scores are exactly classScores, the class average of every exam
// follows sectionBTrend, and the people other screens name keep their numbers.
import { annualExam, nusrat, sectionBTrend, supportStudents, topics, type TopicId } from "./demo";

export interface RosterStudent {
  roll: number;
  name: string;
  initials: string;
  /** Marks out of 30 in each exam of sectionBTrend, oldest first. The last one is the Annual exam. */
  scores: readonly number[];
  /** The analytics topic the student lost the most marks on this year. */
  weakestTopic: TopicId;
}

const TOPIC: Record<string, TopicId> = {
  N: "Newton's laws of motion",
  U: "Units and measurement",
  F: "Friction",
  G: "Motion graphs",
  M: "Momentum",
  W: "Work and energy",
};

// roll, name, Class test 1, Half-yearly, Class test 2, Annual, weakest topic
const ROWS: readonly (readonly [number, string, number, number, number, number, keyof typeof TOPIC])[] = [
  [1, "Abrar Faiyaz", 16, 17, 18, 20, "U"],
  [2, "Anika Tabassum", 8, 10, 12, 16, "N"],
  [3, "Arif Mahmud", 14, 17, 20, 20, "G"],
  [4, "Bushra Anjum", 18, 18, 20, 20, "N"],
  [5, "Raisa Kabir", 27, 29, 28, 27, "M"],
  [6, "Ishraq Ahmed", 10, 12, 11, 15, "N"],
  [7, "Lamia Akter", 17, 17, 18, 20, "U"],
  [8, "Imtiaz Faisal", 21, 22, 24, 25, "F"],
  [9, "Tahmid Hasan", 11, 10, 11, 8, "N"],
  [10, "Moumita Roy", 16, 15, 15, 17, "G"],
  [11, "Nafis Iqbal", 21, 24, 24, 25, "W"],
  [12, "Nowshin Nahar", 16, 16, 15, 19, "N"],
  [13, "Omar Faruk", 12, 13, 14, 18, "U"],
  [14, "Priyanka Dey", 18, 19, 20, 19, "F"],
  [15, "Rafsan Jani", 17, 19, 22, 25, "M"],
  [16, "Rumana Parvin", 18, 21, 22, 25, "N"],
  [17, "Nusrat Jahan", 18, 20, 19, 22, "F"],
  [18, "Sadman Sakib", 12, 14, 16, 16, "G"],
  [19, "Samia Rahman", 21, 24, 25, 25, "U"],
  [20, "Shafin Ahmed", 16, 16, 18, 20, "N"],
  [21, "Sharmin Sultana", 10, 12, 11, 16, "N"],
  [22, "Shahriar Nafees", 18, 18, 18, 20, "F"],
  [23, "Sadia Islam", 8, 9, 9, 13, "N"],
  [24, "Tanzila Haque", 23, 22, 21, 20, "U"],
  [25, "Zubair Rahman", 14, 16, 17, 20, "G"],
  [26, "Umme Habiba", 21, 25, 23, 25, "M"],
  [27, "Mitu Akter", 6, 8, 10, 11, "G"],
  [28, "Wasif Anwar", 18, 19, 20, 21, "N"],
  [29, "Ayesha Siddika", 15, 15, 15, 17, "U"],
  [30, "Ehsan Habib", 17, 18, 18, 20, "F"],
  [31, "Fariha Islam", 16, 16, 19, 20, "N"],
  [32, "Galib Mahmud", 16, 17, 16, 20, "G"],
  [33, "Rashed Karim", 12, 11, 14, 12, "F"],
  [34, "Humaira Afrin", 15, 17, 18, 22, "U"],
  [35, "Jahid Sarwar", 20, 22, 20, 21, "N"],
  [36, "Keya Biswas", 17, 16, 16, 18, "N"],
  [37, "Labib Mahbub", 19, 20, 21, 21, "M"],
  [38, "Nayeem Hossain", 10, 12, 14, 14, "W"],
  [39, "Mim Khatun", 13, 15, 16, 17, "U"],
  [40, "Rizwan Haider", 19, 20, 20, 20, "F"],
  [41, "Ritu Barua", 15, 17, 17, 21, "N"],
  [42, "Zarif Ahsan", 10, 12, 11, 15, "U"],
];

const initialsOf = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .join("");

export const roster: RosterStudent[] = ROWS.map(([roll, name, ct1, half, ct2, annual, topic]) => ({
  roll,
  name,
  initials: initialsOf(name),
  scores: [ct1, half, ct2, annual],
  weakestTopic: TOPIC[topic],
}));

/** Every exam this year is marked out of the Annual exam's 30. */
export const FULL_MARKS = annualExam.fullMarks;
/** "Class test 2": the exam before the Annual exam. */
export const previousExamName = sectionBTrend[sectionBTrend.length - 2].exam;
/** Up this many points since the last exam counts as improving. */
export const IMPROVING_BY = 3;

export const annualScore = (s: RosterStudent) => s.scores[s.scores.length - 1];
export const changeSinceLast = (s: RosterStudent) => annualScore(s) - s.scores[s.scores.length - 2];
/** Below half marks, as on the analytics screen. */
export const needsSupport = (s: RosterStudent) => annualScore(s) < FULL_MARKS / 2;
export const isImproving = (s: RosterStudent) => changeSinceLast(s) >= IMPROVING_BY;

export type RosterFilter = "all" | "support" | "improving";
export type RosterSort = "roll" | "score";

export const ROSTER_FILTERS: readonly { value: RosterFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "support", label: "Needs support" },
  { value: "improving", label: "Improving" },
];

export const ROSTER_SORTS: readonly { value: RosterSort; label: string }[] = [
  { value: "roll", label: "Roll" },
  { value: "score", label: "Score" },
];

const FILTER_TEST: Record<RosterFilter, (s: RosterStudent) => boolean> = {
  all: () => true,
  support: needsSupport,
  improving: isImproving,
};

export const rosterCounts: Record<RosterFilter, number> = {
  all: roster.length,
  support: roster.filter(needsSupport).length,
  improving: roster.filter(isImproving).length,
};

/** Name or roll: "nus", "17", "Roll 05" and "roll 5" all find their student. */
export function matchesStudent(student: RosterStudent, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const digits = q.replace(/^roll\s*/, "");
  if (/^\d+$/.test(digits)) return student.roll === Number(digits);
  return student.name.toLowerCase().includes(q);
}

export function filterRoster(list: readonly RosterStudent[], filter: RosterFilter, query: string): RosterStudent[] {
  return list.filter((s) => FILTER_TEST[filter](s) && matchesStudent(s, query));
}

/** By roll, or by annual score from the top with ties in roll order. */
export function sortRoster(list: readonly RosterStudent[], sort: RosterSort): RosterStudent[] {
  return [...list].sort((a, b) => (sort === "score" ? annualScore(b) - annualScore(a) : 0) || a.roll - b.roll);
}

export function findStudent(roll: number | null): RosterStudent | undefined {
  return roll === null ? undefined : roster.find((s) => s.roll === roll);
}

/** Reads `?roll=17`; anything that is not a roll in this class gives null. */
export function parseRoll(value: string | null): number | null {
  if (!value || !/^\d+$/.test(value)) return null;
  const roll = Number(value);
  return findStudent(roll) ? roll : null;
}

export function studentsHref(roll?: number): string {
  return roll === undefined ? "/teacher/students/" : `/teacher/students/?roll=${roll}`;
}

/** "Roll 05", as printed on the answer scripts. */
export const rollLabel = (roll: number) => `Roll ${String(roll).padStart(2, "0")}`;

export type Direction = "up" | "down" | "flat";

/** "3 points up", "1 point down", "No change": the analytics wording. */
export function changeWords(n: number): { direction: Direction; words: string } {
  const unit = Math.abs(n) === 1 ? "point" : "points";
  if (n > 0) return { direction: "up", words: `${n} ${unit} up` };
  if (n < 0) return { direction: "down", words: `${-n} ${unit} down` };
  return { direction: "flat", words: "No change" };
}

export interface HistoryPoint {
  exam: string;
  score: number;
  percent: number;
  classPercent: number;
}

/** The student's share of the marks in each exam, next to the class average. */
export function examHistory(s: RosterStudent): HistoryPoint[] {
  return sectionBTrend.map((exam, i) => ({
    exam: exam.exam,
    score: s.scores[i],
    percent: Math.round((s.scores[i] / FULL_MARKS) * 100),
    classPercent: exam.percent,
  }));
}

export interface ExamResult {
  exam: string;
  score: number;
  outOf: number;
}

export interface StudentRecord extends RosterStudent {
  /** Every exam this year, oldest first: Class test 1, Half-yearly, Class test 2, Annual. */
  history: ExamResult[];
}

/** One student with their exam history, e.g. for Nusrat's own profile: `studentByRoll(nusrat.roll)`. */
export function studentByRoll(roll: number): StudentRecord | undefined {
  const student = findStudent(roll);
  if (!student) return undefined;
  return {
    ...student,
    history: sectionBTrend.map((exam, i) => ({ exam: exam.exam, score: student.scores[i], outOf: FULL_MARKS })),
  };
}

export function topicAverage(topic: TopicId): number {
  return topics.find((t) => t.name === topic)!.percent;
}

export type ActionIcon = "script" | "student" | "analytics";

export interface StudentAction {
  label: string;
  href: string;
  icon: ActionIcon;
  primary: boolean;
}

const SUPPORT_ROLLS = new Set<number>(supportStudents.map((s) => s.roll));

/** Where the teacher can go next. Only Nusrat's script is drawn in this demo. */
export function studentActions(s: RosterStudent): StudentAction[] {
  if (s.roll === nusrat.roll) {
    return [
      { label: "Open script", href: "/teacher/review/", icon: "script", primary: true },
      { label: "See as student", href: "/student/", icon: "student", primary: false },
    ];
  }
  if (SUPPORT_ROLLS.has(s.roll)) {
    return [{ label: "Open in analytics", href: "/teacher/analytics/#support", icon: "analytics", primary: true }];
  }
  return [{ label: "Class analytics", href: "/teacher/analytics/", icon: "analytics", primary: false }];
}
