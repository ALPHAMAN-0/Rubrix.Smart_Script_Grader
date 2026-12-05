// The practice set Shirin sent after the annual exam: five questions on Newton's
// laws of motion, made from the rubric points the class lost marks on.
// Bangla first: it is written for Class 9 students in Bangladesh.
import type { TopicId } from "./demo";

export interface PracticeOption {
  bn: string;
  en: string;
}

interface PracticeBase {
  id: number;
  promptBn: string;
  promptEn: string;
  explanationBn: string;
  explanationEn: string;
  /** The question 3 rubric point it practises (q3Rubric id), or null for a class-wide slip. */
  rubricPoint: number | null;
  topicId: TopicId;
}

/** Pick one of four options; `answer` is the index of the right one. */
export interface ChoicePracticeQuestion extends PracticeBase {
  kind: "choice";
  options: PracticeOption[];
  answer: number;
}

/** Type a number; `answer` is the value in `unit`. */
export interface NumericPracticeQuestion extends PracticeBase {
  kind: "numeric";
  answer: number;
  unit: string;
}

export type PracticeQuestion = ChoicePracticeQuestion | NumericPracticeQuestion;

const TOPIC: TopicId = "Newton's laws of motion";

export const newtonPracticeSet: PracticeQuestion[] = [
  {
    id: 1,
    kind: "choice",
    promptBn: "বলের এসআই একক কোনটি?",
    promptEn: "What is the SI unit of force?",
    options: [
      { bn: "নিউটন (N)", en: "newton (N)" },
      { bn: "জুল (J)", en: "joule (J)" },
      { bn: "কিলোগ্রাম মিটার/সেকেন্ড (kg m/s)", en: "kilogram metre per second (kg m/s)" },
      { bn: "ওয়াট (W)", en: "watt (W)" },
    ],
    answer: 0,
    explanationBn:
      "বলের একক নিউটন (N)। F = ma থেকে ১ N = ১ kg × ১ m/s² = ১ kg m/s²। জুল কাজ ও শক্তির একক, kg m/s ভরবেগের একক আর ওয়াট ক্ষমতার একক।",
    explanationEn:
      "Force is measured in newtons (N). From F = ma, 1 N = 1 kg × 1 m/s² = 1 kg m/s². The joule is the unit of work and energy, kg m/s is the unit of momentum and the watt is the unit of power.",
    rubricPoint: 2,
    topicId: TOPIC,
  },
  {
    id: 2,
    kind: "choice",
    promptBn: "একই বল দিয়ে একটি খালি ঠেলাগাড়ি আর একটি মালভর্তি ঠেলাগাড়ি ঠেলা হলো। কোনটির ত্বরণ বেশি হবে?",
    promptEn: "The same force pushes an empty cart and a loaded cart. Which one has the larger acceleration?",
    options: [
      { bn: "খালি ঠেলাগাড়িটির", en: "The empty cart" },
      { bn: "মালভর্তি ঠেলাগাড়িটির", en: "The loaded cart" },
      { bn: "দুটির ত্বরণ সমান", en: "Both have the same acceleration" },
      { bn: "কোনোটিরই ত্বরণ হবে না", en: "Neither of them accelerates" },
    ],
    answer: 0,
    explanationBn:
      "a = F/m। বল একই থাকলে ভর যত কম, ত্বরণ তত বেশি। খালি ঠেলাগাড়ির ভর কম, তাই এর ত্বরণ বেশি। উদাহরণ লেখার সময় বল আর ত্বরণের এই সম্পর্কটা লিখবে।",
    explanationEn:
      "a = F/m. With the same force, the smaller the mass, the larger the acceleration. The empty cart has less mass, so it accelerates more. When you give an example, say how the force changes the acceleration.",
    rubricPoint: 3,
    topicId: TOPIC,
  },
  {
    id: 3,
    kind: "choice",
    promptBn: "৬০ kg ভরের একজন নভোচারী চাঁদে গেলেন। চাঁদে তাঁর কোনটি বদলে যাবে?",
    promptEn: "An astronaut with a mass of 60 kg goes to the Moon. What changes there?",
    options: [
      { bn: "শুধু ভর", en: "Only the mass" },
      { bn: "শুধু ওজন", en: "Only the weight" },
      { bn: "ভর ও ওজন দুটোই", en: "Both the mass and the weight" },
      { bn: "কোনোটিই বদলাবে না", en: "Neither of them" },
    ],
    answer: 1,
    explanationBn:
      "ভর হলো বস্তুতে থাকা পদার্থের পরিমাণ, তাই চাঁদেও ভর ৬০ kg থাকে। ওজন হলো বস্তুর উপর অভিকর্ষ বল, W = mg। চাঁদের g পৃথিবীর প্রায় ছয় ভাগের এক ভাগ, তাই ওজন কমে যায়। ভরের একক kg, ওজনের একক N।",
    explanationEn:
      "Mass is the amount of matter in a body, so it stays 60 kg on the Moon. Weight is the pull of gravity on the body, W = mg. The Moon's g is about one sixth of the Earth's, so the weight drops. Mass is measured in kg, weight in N.",
    rubricPoint: null,
    topicId: TOPIC,
  },
  {
    id: 4,
    kind: "numeric",
    promptBn: "৫ kg ভরের একটি বস্তুতে ২ m/s² ত্বরণ সৃষ্টি করতে কত নিউটন বল লাগবে?",
    promptEn: "How many newtons of force give a 5 kg body an acceleration of 2 m/s²?",
    answer: 10,
    unit: "N",
    explanationBn: "F = ma = ৫ kg × ২ m/s² = ১০ N। উত্তরের সাথে একক N লিখতে ভুলো না।",
    explanationEn: "F = ma = 5 kg × 2 m/s² = 10 N. Remember to write the unit, N, with your answer.",
    rubricPoint: 2,
    topicId: TOPIC,
  },
  {
    id: 5,
    kind: "choice",
    promptBn: "নিউটনের গতির দ্বিতীয় সূত্র অনুযায়ী বস্তুর ভরবেগের পরিবর্তন কোন দিকে ঘটে?",
    promptEn: "By Newton's second law, in which direction does a body's momentum change?",
    options: [
      { bn: "বল যেদিকে ক্রিয়া করে সেদিকে", en: "In the direction the force acts" },
      { bn: "বলের ঠিক বিপরীত দিকে", en: "Opposite to the force" },
      { bn: "বলের সাথে লম্বভাবে", en: "At right angles to the force" },
      { bn: "সবসময় বস্তুর আগের গতির দিকে", en: "Always along the body's earlier motion" },
    ],
    answer: 0,
    explanationBn:
      "দ্বিতীয় সূত্র বলে, বস্তুর ভরবেগের পরিবর্তনের হার প্রযুক্ত বলের সমানুপাতিক এবং বল যেদিকে ক্রিয়া করে ভরবেগের পরিবর্তনও সেদিকে ঘটে। সূত্র লেখার সময় দিকের অংশটুকু বাদ দিয়ো না।",
    explanationEn:
      "The second law says the rate of change of momentum is proportional to the applied force and takes place in the direction in which the force acts. Keep the direction part when you state the law.",
    rubricPoint: 1,
    topicId: TOPIC,
  },
];

export const practiceSetSummary = {
  id: "newton-laws",
  titleBn: "নিউটনের গতিসূত্র: ৫টি অনুশীলনী প্রশ্ন",
  titleEn: "Newton's laws of motion: 5 practice questions",
  topicId: TOPIC,
  questions: newtonPracticeSet.length,
  minutes: 15,
  minutesBn: "সময় লাগবে প্রায় ১৫ মিনিট",
  minutesEn: "About 15 minutes",
  sourceBn: "যে রুব্রিক পয়েন্টে নম্বর কাটা গেছে, সেগুলো থেকে বানানো।",
  sourceEn: "Made from the rubric points where marks were lost.",
  sentByBn: "শিরিন ম্যাডাম পাঠিয়েছেন",
  sentByEn: "Sent by Shirin Madam",
} as const;

/** What the store keeps for one answer: the option index or the typed number, as text. */
export type PracticeAnswer = string | number | null | undefined;

const BANGLA_DIGITS = "০১২৩৪৫৬৭৮৯";

/** The first number in what the student typed: "10 N", " ১০ ", "10.0" all read as 10. */
function readNumber(value: PracticeAnswer): number | null {
  if (value == null) return null;
  const latin = String(value).replace(/[০-৯]/g, (d) => String(BANGLA_DIGITS.indexOf(d)));
  const match = latin.match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function isAnswered(value: PracticeAnswer): boolean {
  return value != null && String(value).trim() !== "";
}

export function checkPracticeAnswer(question: PracticeQuestion, value: PracticeAnswer): boolean {
  if (!isAnswered(value)) return false;
  const n = readNumber(value);
  if (n === null) return false;
  if (question.kind === "choice") return n === question.answer;
  return Math.abs(n - question.answer) < 1e-9;
}

export interface PracticeResult {
  id: number;
  answered: boolean;
  correct: boolean;
}

export interface PracticeScore {
  correct: number;
  answered: number;
  total: number;
  /** Whole percent of the set answered correctly. */
  percent: number;
  results: PracticeResult[];
}

/** Marks a set of answers, keyed by question id. Pure: the answers are not changed. */
export function scorePractice(
  answers: Readonly<Record<number, PracticeAnswer>>,
  questions: readonly PracticeQuestion[] = newtonPracticeSet,
): PracticeScore {
  const results = questions.map((q) => ({
    id: q.id,
    answered: isAnswered(answers[q.id]),
    correct: checkPracticeAnswer(q, answers[q.id]),
  }));
  const correct = results.filter((r) => r.correct).length;
  const total = questions.length;
  return {
    correct,
    answered: results.filter((r) => r.answered).length,
    total,
    percent: total === 0 ? 0 : Math.round((correct / total) * 100),
    results,
  };
}
