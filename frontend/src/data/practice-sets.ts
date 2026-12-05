// Screen-only data for "06b Practice Sets": a set of five questions for each student who
// scored below half, built from the topics they lost marks on, and the class set on the
// weakest topic (Newton's laws, from ./practice). Questions are Bangla first, as students see them.
import { annualExam, supportStudents, type TopicId } from "./demo";
import { newtonPracticeSet, type PracticeQuestion } from "./practice";

/** The analytics table names topics briefly ("Units"); questions carry the full topic. */
const TOPIC_OF: Record<string, TopicId> = {
  "Newton's laws": "Newton's laws of motion",
  Units: "Units and measurement",
  "Motion graphs": "Motion graphs",
  Friction: "Friction",
  Momentum: "Momentum",
  "Work and energy": "Work and energy",
};

/** The short name the teacher sees on a question's topic chip. */
export const SHORT_TOPIC: Record<TopicId, string> = Object.fromEntries(
  Object.entries(TOPIC_OF).map(([short, topic]) => [topic, short]),
) as Record<TopicId, string>;

type Option = readonly [bn: string, en: string];

function choice(
  id: number,
  topicId: TopicId,
  [promptBn, promptEn]: Option,
  options: readonly Option[],
  answer: number,
  [explanationBn, explanationEn]: Option,
): PracticeQuestion {
  return {
    id,
    kind: "choice",
    topicId,
    promptBn,
    promptEn,
    options: options.map(([bn, en]) => ({ bn, en })),
    answer,
    explanationBn,
    explanationEn,
    rubricPoint: null,
  };
}

function numeric(
  id: number,
  topicId: TopicId,
  [promptBn, promptEn]: Option,
  answer: number,
  unit: string,
  [explanationBn, explanationEn]: Option,
): PracticeQuestion {
  return { id, kind: "numeric", topicId, promptBn, promptEn, answer, unit, explanationBn, explanationEn, rubricPoint: null };
}

const U: TopicId = "Units and measurement";
const G: TopicId = "Motion graphs";
const F: TopicId = "Friction";
const M: TopicId = "Momentum";
const W: TopicId = "Work and energy";

/** Questions for the other topics, three each. Newton's laws use the class set's five. */
export const topicQuestions: PracticeQuestion[] = [
  choice(
    101,
    U,
    ["নিচের কোনটি মৌলিক এসআই একক?", "Which of these is a base SI unit?"],
    [
      ["কিলোগ্রাম (kg)", "kilogram (kg)"],
      ["নিউটন (N)", "newton (N)"],
      ["জুল (J)", "joule (J)"],
      ["ওয়াট (W)", "watt (W)"],
    ],
    0,
    [
      "কিলোগ্রাম সাতটি মৌলিক এককের একটি। নিউটন, জুল আর ওয়াট এদের থেকে তৈরি লব্ধ একক।",
      "The kilogram is one of the seven base units. The newton, joule and watt are derived from them.",
    ],
  ),
  numeric(
    102,
    U,
    ["২.৫ km-এ কত মিটার?", "How many metres are there in 2.5 km?"],
    2500,
    "m",
    ["১ km = ১০০০ m, তাই ২.৫ km = ২.৫ × ১০০০ m = ২৫০০ m।", "1 km = 1000 m, so 2.5 km = 2.5 × 1000 m = 2500 m."],
  ),
  choice(
    103,
    U,
    ["ত্বরণের একক কোনটি?", "What is the unit of acceleration?"],
    [
      ["m/s²", "m/s²"],
      ["m/s", "m/s"],
      ["N", "N"],
      ["kg m/s", "kg m/s"],
    ],
    0,
    ["ত্বরণ হলো প্রতি সেকেন্ডে বেগের পরিবর্তন: (m/s) ÷ s = m/s²।", "Acceleration is the change in velocity each second: (m/s) ÷ s = m/s²."],
  ),
  choice(
    111,
    G,
    ["বেগ-সময় লেখচিত্রে রেখার ঢাল কী নির্দেশ করে?", "On a velocity–time graph, what does the slope of the line give?"],
    [
      ["ত্বরণ", "The acceleration"],
      ["অতিক্রান্ত দূরত্ব", "The distance travelled"],
      ["দ্রুতি", "The speed"],
      ["বল", "The force"],
    ],
    0,
    ["ঢাল = বেগের পরিবর্তন ÷ সময়, অর্থাৎ ত্বরণ।", "Slope = change in velocity ÷ time taken, which is the acceleration."],
  ),
  numeric(
    112,
    G,
    [
      "একটি গাড়ির বেগ ৫ s-এ সমভাবে ০ থেকে ২০ m/s হলো। এর ত্বরণ কত m/s²?",
      "A car's velocity rises steadily from 0 to 20 m/s in 5 s. What is its acceleration in m/s²?",
    ],
    4,
    "m/s²",
    ["a = (২০ − ০) ÷ ৫ = ৪ m/s²।", "a = (20 − 0) ÷ 5 = 4 m/s²."],
  ),
  choice(
    113,
    G,
    ["দূরত্ব-সময় লেখচিত্র একটি অনুভূমিক সরলরেখা। বস্তুটি কী করছে?", "A distance–time graph is a flat, horizontal line. What is the body doing?"],
    [
      ["স্থির আছে", "Standing still"],
      ["সমদ্রুতিতে চলছে", "Moving at a steady speed"],
      ["দ্রুতি বাড়ছে", "Speeding up"],
      ["দ্রুতি কমছে", "Slowing down"],
    ],
    0,
    ["সময়ের সাথে দূরত্ব বদলাচ্ছে না, তাই বস্তুটি স্থির।", "The distance does not change with time, so the body is at rest."],
  ),
  choice(
    121,
    F,
    ["নিচের কোনটি ঘর্ষণ বাড়ায়?", "Which of these increases friction?"],
    [
      ["অমসৃণ তল", "Rougher surfaces"],
      ["তলের মাঝে তেল", "Oil between the surfaces"],
      ["বল বিয়ারিং", "Ball bearings"],
      ["আরও মসৃণ রাস্তা", "A smoother road"],
    ],
    0,
    [
      "অমসৃণ তল একে অপরের সাথে বেশি আটকে যায়, তাই ঘর্ষণ বাড়ে। তেল, বল বিয়ারিং আর মসৃণ রাস্তা ঘর্ষণ কমায়।",
      "Rough surfaces catch on each other more, so friction rises. Oil, ball bearings and smooth roads all reduce it.",
    ],
  ),
  choice(
    122,
    F,
    ["রাস্তায় গড়িয়ে চলা চাকার উপর কোন ধরনের ঘর্ষণ ক্রিয়া করে?", "Which kind of friction acts on a wheel rolling along a road?"],
    [
      ["আবর্ত ঘর্ষণ", "Rolling friction"],
      ["বিসর্প ঘর্ষণ", "Sliding friction"],
      ["প্রবাহী ঘর্ষণ", "Fluid friction"],
      ["স্থিতি ঘর্ষণ", "Static friction"],
    ],
    0,
    ["কোনো তলের উপর গড়িয়ে চলা চাকা আবর্ত ঘর্ষণ অনুভব করে, যা সবচেয়ে কম।", "A wheel rolling on a surface meets rolling friction, the smallest kind."],
  ),
  choice(
    123,
    F,
    ["খেলার জুতার তলায় খাঁজ কাটা থাকে কেন?", "Why do the soles of sports shoes have deep grooves?"],
    [
      ["ঘর্ষণ বাড়িয়ে পিছলে পড়া ঠেকাতে", "To increase friction so feet do not slip"],
      ["জুতা হালকা করতে", "To make the shoes lighter"],
      ["ঘর্ষণ কমাতে", "To reduce friction"],
      ["পিছলে দ্রুত দৌড়াতে", "To slide and run faster"],
    ],
    0,
    ["খাঁজ মাটিকে আঁকড়ে ধরে ঘর্ষণ বাড়ায়, তাই খেলোয়াড় পিছলে পড়ে না।", "The grooves grip the ground and increase friction, so the player does not slip."],
  ),
  numeric(
    131,
    M,
    ["৩ m/s বেগে চলা ২ kg ভরের একটি বলের ভরবেগ কত?", "What is the momentum of a 2 kg ball moving at 3 m/s?"],
    6,
    "kg m/s",
    ["p = mv = ২ kg × ৩ m/s = ৬ kg m/s।", "p = mv = 2 kg × 3 m/s = 6 kg m/s."],
  ),
  choice(
    132,
    M,
    ["ভরবেগের একক কোনটি?", "What is the unit of momentum?"],
    [
      ["kg m/s", "kg m/s"],
      ["N", "N"],
      ["kg m/s²", "kg m/s²"],
      ["J", "J"],
    ],
    0,
    ["ভরবেগ = ভর × বেগ, তাই একক kg × m/s = kg m/s।", "Momentum is mass × velocity, so its unit is kg × m/s = kg m/s."],
  ),
  choice(
    133,
    M,
    ["গুলি ছোড়ার সময় বন্দুক পেছনে ধাক্কা দেয়। কোন নীতি দিয়ে এটি ব্যাখ্যা করা যায়?", "A gun kicks back when it fires a bullet. Which principle explains this?"],
    [
      ["ভরবেগের সংরক্ষণ নীতি", "Conservation of momentum"],
      ["ভরের সংরক্ষণ নীতি", "Conservation of mass"],
      ["নিউটনের প্রথম সূত্র", "Newton's first law"],
      ["হুকের সূত্র", "Hooke's law"],
    ],
    0,
    [
      "গুলি ছোড়ার আগে মোট ভরবেগ শূন্য। গুলির সামনের দিকের ভরবেগ বন্দুকের পেছনের দিকের ভরবেগ দিয়ে সমান হয়।",
      "Before firing, the total momentum is zero. The bullet's forward momentum is balanced by the gun's backward momentum.",
    ],
  ),
  numeric(
    141,
    W,
    ["১০ N বল একটি বাক্সকে বলের দিকে ৩ m সরাল। কত জুল কাজ হলো?", "A 10 N force moves a box 3 m in the direction of the force. How much work is done, in joules?"],
    30,
    "J",
    ["W = Fs = ১০ N × ৩ m = ৩০ J।", "W = Fs = 10 N × 3 m = 30 J."],
  ),
  choice(
    142,
    W,
    ["টেনে রাখা রাবার ব্যান্ডে কোন শক্তি জমা থাকে?", "What energy does a stretched rubber band store?"],
    [
      ["বিভব (স্থিতিস্থাপক) শক্তি", "Potential (elastic) energy"],
      ["গতিশক্তি", "Kinetic energy"],
      ["তাপশক্তি", "Heat energy"],
      ["শব্দশক্তি", "Sound energy"],
    ],
    0,
    ["টানলে এর আকার বদলায়, আর শক্তি স্থিতিস্থাপক বিভব শক্তি হিসেবে জমা থাকে।", "Stretching changes its shape, and the energy is stored as elastic potential energy."],
  ),
  choice(
    143,
    W,
    ["একজন লোক ৫ মিনিট একটি ভারী ব্যাগ স্থির ধরে রাখলেন। ব্যাগের উপর তিনি কত কাজ করলেন?", "A man holds a heavy bag still for 5 minutes. How much work does he do on the bag?"],
    [
      ["কোনো কাজ করেননি", "None"],
      ["অনেক কাজ করেছেন", "A lot"],
      ["ব্যাগের ভরের উপর নির্ভর করে", "It depends on the bag's mass"],
      ["সময়ের উপর নির্ভর করে", "It depends on the time"],
    ],
    0,
    ["কাজ = বল × সরণ। ব্যাগটি সরেনি, তাই কাজ শূন্য।", "Work = force × distance moved. The bag does not move, so no work is done."],
  ),
];

/** Every question a set can use, by topic. */
function poolFor(topic: TopicId): PracticeQuestion[] {
  if (topic === "Newton's laws of motion") return newtonPracticeSet;
  return topicQuestions.filter((q) => q.topicId === topic);
}

export const SET_SIZE = 5;

/** Five questions: all from one topic, or three from the first and two from the second. */
export function buildSet(topics: readonly TopicId[]): PracticeQuestion[] {
  if (topics.length === 1) return poolFor(topics[0]).slice(0, SET_SIZE);
  const [first, second] = topics;
  return [...poolFor(first).slice(0, 3), ...poolFor(second).slice(0, SET_SIZE - 3)];
}

export interface PracticeSetDraft {
  /** "class", or "roll-9" for a student. */
  id: string;
  kind: "student" | "class";
  /** "Tahmid Hasan" or "Class 9, Section B". */
  name: string;
  initials: string | null;
  roll: number | null;
  score: number | null;
  topics: TopicId[];
  /** Who it goes to: "Tahmid" or "the class". */
  recipient: string;
  students: number;
  questions: PracticeQuestion[];
}

const studentSets: PracticeSetDraft[] = supportStudents.map((student) => {
  const topics = student.topics.map((topic) => TOPIC_OF[topic]);
  return {
    id: `roll-${student.roll}`,
    kind: "student",
    name: student.name,
    initials: student.initials,
    roll: student.roll,
    score: student.score,
    topics,
    recipient: student.name.split(" ")[0],
    students: 1,
    questions: buildSet(topics),
  };
});

export const classSet: PracticeSetDraft = {
  id: "class",
  kind: "class",
  name: `${annualExam.classLabel}, Section ${annualExam.section}`,
  initials: null,
  roll: null,
  score: null,
  topics: ["Newton's laws of motion"],
  recipient: "the class",
  students: annualExam.scripts,
  questions: newtonPracticeSet,
};

/** The five students' sets first (the analytics table's order), then the class set. */
export const practiceSets: PracticeSetDraft[] = [...studentSets, classSet];

/* ------------------------------------------------------------------------ */
/* What the teacher did, saved under STORE_KEYS.practiceSets.                */
/* ------------------------------------------------------------------------ */

export type SetStatus = "draft" | "approved" | "sent";

export interface QuestionEdit {
  promptEn: string;
  promptBn: string;
}

export interface SavedSet {
  status: SetStatus;
  /** When it was sent (ISO time), or null. */
  sentAt: string | null;
  /** Question id → the teacher's wording. */
  edits: Record<string, QuestionEdit>;
}

/** STORE_KEYS.practiceSets: set id ("class", "roll-9", ...) → what the teacher did to it. */
export type PracticeSetsState = Record<string, SavedSet>;

export const DRAFT: SavedSet = { status: "draft", sentAt: null, edits: {} };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const STATUSES: readonly SetStatus[] = ["draft", "approved", "sent"];

function readEdits(value: unknown): Record<string, QuestionEdit> {
  if (!isRecord(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, QuestionEdit] =>
        isRecord(entry[1]) && typeof entry[1].promptEn === "string" && typeof entry[1].promptBn === "string",
    ),
  );
}

/** One set as saved, or a fresh draft when nothing (or nothing readable) is saved. */
export function savedSet(state: unknown, id: string): SavedSet {
  const raw = isRecord(state) ? state[id] : undefined;
  if (!isRecord(raw)) return DRAFT;
  const status = STATUSES.includes(raw.status as SetStatus) ? (raw.status as SetStatus) : "draft";
  return {
    status,
    sentAt: status === "sent" && typeof raw.sentAt === "string" ? raw.sentAt : null,
    edits: readEdits(raw.edits),
  };
}

/** The set's questions with the teacher's wording in place. */
export function withEdits(set: PracticeSetDraft, saved: SavedSet): (PracticeQuestion & { edited: boolean })[] {
  return set.questions.map((question) => {
    const edit = saved.edits[String(question.id)];
    return edit ? { ...question, ...edit, edited: true } : { ...question, edited: false };
  });
}

/** "Newton's laws and Units", "Friction". */
export function topicList(topics: readonly TopicId[]): string {
  const names = topics.map((topic) => SHORT_TOPIC[topic]);
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
}

export const PRACTICE_MINUTES = 15;
