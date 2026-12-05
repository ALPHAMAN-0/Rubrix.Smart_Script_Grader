// Every question of the Section B annual exam (Physics, Class 9) with its rubric,
// Nusrat's marks and feedback. Question 3 is built from q3 and q3Rubric in ./demo,
// so the screens made in round 1 keep their numbers. Physics follows the
// NCTB Class 9-10 Physics textbook (chapters 2 to 4).
import { sumBy } from "@/lib/marks";
import { nusratAnswers, q3, q3Rubric, type AnswerState, type RubricPoint, type TopicId } from "./demo";

export type { RubricPoint, TopicId } from "./demo";

/** Topic names in Bangla, for the student screens. */
export const topicNamesBn: Record<TopicId, string> = {
  "Newton's laws of motion": "নিউটনের গতিসূত্র",
  "Units and measurement": "একক ও পরিমাপ",
  Friction: "ঘর্ষণ",
  "Motion graphs": "গতির লেখচিত্র",
  Momentum: "ভরবেগ",
  "Work and energy": "কাজ ও শক্তি",
};

export interface DoubtfulWord {
  word: string;
  /** How sure Rubrix is of its reading, in percent. */
  confidence: number;
}

export interface ExamQuestion {
  number: number;
  title: string;
  titleBn: string;
  /** Short topic label, as the support table writes it. */
  topic: string;
  topicBn: string;
  /** The analytics topic this question counts towards. */
  topicId: TopicId;
  marks: number;
  /** Nusrat's marks as Rubrix suggested them (the sum of the rubric's awarded marks). */
  awarded: number;
  state: AnswerState;
  noteBn: string;
  noteEn: string;
  questionBn: string;
  questionEn: string;
  modelAnswerBn: string;
  modelAnswerEn: string;
  rubric: RubricPoint[];
  feedbackBn: string;
  feedbackEn: string;
  rememberBn: string;
  rememberEn: string;
  /** How sure Rubrix is of the handwriting, in percent. */
  handwritingConfidence: number;
  /** How close the answer's meaning is to the model answer, 0 to 1. */
  meaningMatch: number;
  /** The script page the answer starts on. */
  page: number;
  /** Every script page the answer is on. */
  pages: number[];
  doubtfulWord?: DoubtfulWord;
}

type Content = Omit<ExamQuestion, "title" | "titleBn" | "marks" | "awarded" | "state" | "noteBn">;

const point = (
  id: number,
  awarded: number,
  max: number,
  text: Omit<RubricPoint, "id" | "awarded" | "max">,
): RubricPoint => ({ id, ...text, awarded, max });

const content: Content[] = [
  {
    number: 1,
    topic: "Units",
    topicBn: topicNamesBn["Units and measurement"],
    topicId: "Units and measurement",
    noteEn: "Full marks",
    questionBn: "বেগ কাকে বলে? বেগ স্কেলার না ভেক্টর রাশি, কারণসহ লেখ। বেগের এসআই একক কী?",
    questionEn: "What is velocity? Is it a scalar or a vector quantity, and why? What is its SI unit?",
    modelAnswerBn:
      "সময়ের সাথে বস্তুর সরণের হারকে বেগ বলে, v = s/t। বেগের মান ও দিক দুটোই আছে, তাই বেগ একটি ভেক্টর রাশি। বেগের এসআই একক মিটার/সেকেন্ড (m/s)।",
    modelAnswerEn:
      "Velocity is the rate of change of displacement with time, v = s/t. It has both size and direction, so it is a vector quantity. Its SI unit is the metre per second (m/s).",
    rubric: [
      point(1, 1, 1, {
        title: "Defines velocity as the rate of change of displacement",
        short: "Defines velocity",
        titleBn: "বেগের সংজ্ঞা: সময়ের সাথে সরণের হার",
        reason: "Same meaning as your model answer (match 0.96).",
        reasonBn: "বেগের সংজ্ঞা ঠিকভাবে লিখেছ।",
        quote: "সময়ের সাথে বস্তুর সরণের হারকে বেগ বলে",
        acceptWords: ["সরণের হার", "rate of change of displacement"],
      }),
      point(2, 1, 1, {
        title: "Says velocity is a vector: it has size and direction",
        short: "A vector quantity",
        titleBn: "বেগ ভেক্টর রাশি: মান ও দিক দুটোই আছে",
        reason: "Calls it a vector and gives the reason.",
        reasonBn: "বেগ যে ভেক্টর রাশি, কারণসহ লিখেছ।",
        quote: "বেগ একটি ভেক্টর রাশি, কারণ এর মান ও দিক দুটোই আছে",
        acceptWords: ["ভেক্টর", "vector", "মান ও দিক"],
      }),
      point(3, 1, 1, {
        title: "Writes the SI unit, metre per second (m/s)",
        short: "Unit m/s",
        titleBn: "এসআই একক মিটার/সেকেন্ড (m/s)",
        reason: "The unit is right.",
        reasonBn: "একক ঠিক লিখেছ।",
        quote: "বেগের এসআই একক মিটার/সেকেন্ড (m/s)",
        acceptWords: ["m/s", "মিটার/সেকেন্ড", "m s⁻¹"],
      }),
    ],
    feedbackBn: "বেগের সংজ্ঞা, ভেক্টর রাশি হওয়ার কারণ আর একক তিনটিই ঠিক লিখেছ। খুব ভালো।",
    feedbackEn: "Your definition, the reason velocity is a vector and the unit are all correct. Well done.",
    rememberBn: "বেগ = সরণ ÷ সময়, একক m/s। বেগের মান ও দিক দুটোই আছে।",
    rememberEn: "Velocity = displacement ÷ time, in m/s. It has both size and direction.",
    handwritingConfidence: 97,
    meaningMatch: 0.95,
    page: 1,
    pages: [1],
  },
  {
    number: 2,
    topic: "Motion graphs",
    topicBn: topicNamesBn["Motion graphs"],
    topicId: "Motion graphs",
    noteEn: "One mistake finding the slope",
    questionBn:
      "একটি গাড়ির বেগ-সময় লেখচিত্র একটি সরলরেখা, যা (0 s, 2 m/s) ও (5 s, 12 m/s) বিন্দু দিয়ে যায়। (ক) বেগ-সময় লেখচিত্রের ঢাল কী নির্দেশ করে? (খ) লেখচিত্র থেকে গাড়িটির ত্বরণ নির্ণয় কর।",
    questionEn:
      "A car's velocity-time graph is a straight line through (0 s, 2 m/s) and (5 s, 12 m/s). (a) What does the slope of a velocity-time graph give? (b) Find the car's acceleration from the graph.",
    modelAnswerBn:
      "(ক) বেগ-সময় লেখচিত্রের ঢাল ত্বরণ নির্দেশ করে। (খ) আদিবেগ u = 2 m/s, শেষবেগ v = 12 m/s, সময় t = 5 s। ত্বরণ a = ঢাল = (v − u) ÷ t = (12 − 2) ÷ (5 − 0) = 10 ÷ 5 = 2 m/s²।",
    modelAnswerEn:
      "(a) The slope of a velocity-time graph gives the acceleration. (b) Initial velocity u = 2 m/s, final velocity v = 12 m/s, time t = 5 s. Acceleration a = slope = (v − u) ÷ t = (12 − 2) ÷ (5 − 0) = 10 ÷ 5 = 2 m/s².",
    rubric: [
      point(1, 1, 1, {
        title: "Says the slope of a velocity-time graph gives the acceleration",
        short: "Slope is acceleration",
        titleBn: "বেগ-সময় লেখচিত্রের ঢাল ত্বরণ নির্দেশ করে",
        reason: "Correct: the slope gives the acceleration.",
        reasonBn: "ঢাল যে ত্বরণ নির্দেশ করে, তা ঠিক লিখেছ।",
        quote: "বেগ-সময় লেখচিত্রের ঢাল ত্বরণ নির্দেশ করে",
        acceptWords: ["ঢাল", "slope", "ত্বরণ"],
      }),
      point(2, 1, 1, {
        title: "Reads the starting velocity, final velocity and time from the graph",
        short: "Reads the graph",
        titleBn: "লেখচিত্র থেকে আদিবেগ, শেষবেগ ও সময় পড়া",
        reason: "Both points are read correctly.",
        reasonBn: "লেখচিত্র থেকে মানগুলো ঠিক পড়েছ।",
        quote: "t = 0 s এ u = 2 m/s … t = 5 s এ v = 12 m/s",
        acceptWords: ["u = 2 m/s", "v = 12 m/s", "t = 5 s"],
      }),
      point(3, 0, 1, {
        title: "Finds the slope from the change in velocity: (12 − 2) ÷ 5",
        short: "Slope from the change",
        titleBn: "বেগের পরিবর্তন থেকে ঢাল: (12 − 2) ÷ 5",
        reason: "Divided the final velocity, 12, by the time instead of the change in velocity, 12 − 2.",
        reasonBn: "বেগের পরিবর্তন (12 − 2) না নিয়ে শুধু শেষবেগ 12 কে সময় দিয়ে ভাগ করেছ।",
        quote: "= 12 ÷ 5",
        acceptWords: ["v − u", "12 − 2", "10 ÷ 5"],
      }),
      point(4, 1, 1, {
        title: "Gives the acceleration with its unit, m/s²",
        short: "Answer and unit",
        titleBn: "এককসহ ত্বরণ (m/s²)",
        reason: "The unit m/s² is right. The value follows from the slope mistake, so it is not marked down twice.",
        reasonBn: "একক m/s² ঠিক আছে। মানটি আগের ভুল থেকে এসেছে, তাই দ্বিতীয়বার নম্বর কাটা হয়নি।",
        quote: "= 2.4 m/s²",
        acceptWords: ["m/s²", "2 m/s²"],
      }),
    ],
    feedbackBn:
      "ঢাল যে ত্বরণ দেয় তা ঠিক লিখেছ, লেখচিত্র থেকে মানগুলোও ঠিক পড়েছ। কিন্তু ঢাল বের করতে বেগের পরিবর্তন (12 − 2) নিতে হয়, শুধু 12 নয়। তাহলে ত্বরণ হতো 2 m/s²।",
    feedbackEn:
      "You knew the slope gives the acceleration and read both points correctly. For the slope, use the change in velocity, 12 − 2, not just 12. The acceleration is then 2 m/s².",
    rememberBn: "ত্বরণ = বেগের পরিবর্তন ÷ সময় = (v − u) ÷ t",
    rememberEn: "Acceleration = change in velocity ÷ time = (v − u) ÷ t",
    handwritingConfidence: 95,
    meaningMatch: 0.88,
    page: 1,
    pages: [1],
  },
  {
    number: 3,
    topic: q3.topic,
    topicBn: topicNamesBn[q3.topicLong],
    topicId: q3.topicLong,
    noteEn: "Left out the unit of force",
    questionBn: q3.questionBn,
    questionEn: q3.questionEn,
    modelAnswerBn: q3.modelAnswerBn,
    modelAnswerEn:
      "The rate of change of a body's momentum is proportional to the force applied on it and takes place in the direction in which the force acts. In symbols F = ma, and force is measured in newtons (N). Example: the same force gives an empty cart a larger acceleration than a loaded one.",
    rubric: q3Rubric,
    feedbackBn: q3.feedbackBn,
    feedbackEn: q3.feedbackEn,
    rememberBn: q3.rememberBn,
    rememberEn: "The unit of force is the newton (N). 1 N = 1 kg m/s²",
    handwritingConfidence: q3.handwritingConfidence,
    meaningMatch: q3.meaningMatch,
    page: 2,
    pages: [2],
    doubtfulWord: q3.doubtfulWord,
  },
  {
    number: 4,
    topic: "Momentum",
    topicBn: topicNamesBn.Momentum,
    topicId: "Momentum",
    noteEn: "Right method, one step missing",
    questionBn:
      "(ক) ভরবেগ কাকে বলে? এর সূত্র ও একক লেখ। (খ) 2 kg ভরের একটি বস্তু 5 m/s বেগে চলছে। বস্তুটির ভরবেগ নির্ণয় কর। (গ) একটি বাধায় ধাক্কা খেয়ে বস্তুটি 0.5 s এ থেমে যায়। বস্তুটির উপর প্রযুক্ত গড় বলের মান নির্ণয় কর।",
    questionEn:
      "(a) What is momentum? Write its formula and unit. (b) A 2 kg body moves at 5 m/s. Find its momentum. (c) The body hits a barrier and stops in 0.5 s. Find the size of the average force on it.",
    modelAnswerBn:
      "(ক) বস্তুর ভর ও বেগের গুণফলকে ভরবেগ বলে, p = mv; একক kg m/s। (খ) p = mv = 2 × 5 = 10 kg m/s। (গ) ভরবেগের পরিবর্তন Δp = 0 − 10 = −10 kg m/s। গড় বল F = Δp ÷ t = −10 ÷ 0.5 = −20 N, অর্থাৎ বলের মান 20 N, গতির বিপরীত দিকে।",
    modelAnswerEn:
      "(a) Momentum is the product of a body's mass and velocity, p = mv, measured in kg m/s. (b) p = mv = 2 × 5 = 10 kg m/s. (c) Change in momentum Δp = 0 − 10 = −10 kg m/s. Average force F = Δp ÷ t = −10 ÷ 0.5 = −20 N: a force of 20 N against the motion.",
    rubric: [
      point(1, 1, 1, {
        title: "Defines momentum as mass × velocity, p = mv",
        short: "p = mv",
        titleBn: "ভরবেগ = ভর × বেগ (p = mv)",
        reason: "Correct definition and formula.",
        reasonBn: "ভরবেগের সূত্র ঠিক লিখেছ।",
        quote: "ভরবেগ = ভর × বেগ … p = mv",
        acceptWords: ["ভর × বেগ", "p = mv", "mass × velocity"],
      }),
      point(2, 1, 1, {
        title: "Writes the unit of momentum, kg m/s",
        short: "Unit kg m/s",
        titleBn: "ভরবেগের একক kg m/s",
        reason: "The unit is right.",
        reasonBn: "একক ঠিক লিখেছ।",
        quote: "একক kg m/s",
        acceptWords: ["kg m/s", "kg m s⁻¹"],
      }),
      point(3, 1, 1, {
        title: "Finds the momentum: p = 2 × 5 = 10 kg m/s",
        short: "Momentum 10 kg m/s",
        titleBn: "ভরবেগ নির্ণয়: p = 2 × 5 = 10 kg m/s",
        reason: "Right working and answer, with the unit.",
        reasonBn: "হিসাব ও উত্তর এককসহ ঠিক আছে।",
        quote: "p = 2 × 5 = 10 kg m/s",
        acceptWords: ["10 kg m/s"],
      }),
      point(4, 0, 1, {
        title: "Works out the change in momentum: Δp = 0 − 10 = −10 kg m/s",
        short: "Change in momentum",
        titleBn: "ভরবেগের পরিবর্তন: Δp = 0 − 10 = −10 kg m/s",
        reason: "This step is missing: 10 goes straight into the formula without showing the change from 10 to 0.",
        reasonBn: "এই ধাপটি বাদ গেছে: ভরবেগ 10 থেকে 0 হওয়ার পরিবর্তন না দেখিয়ে সরাসরি 10 বসিয়েছ।",
        quote: "F = 10 ÷ 0.5",
        acceptWords: ["Δp", "0 − 10", "ভরবেগের পরিবর্তন"],
      }),
      point(5, 2, 2, {
        title: "Finds the average force, F = Δp ÷ t = 20 N, with its unit",
        short: "Average force 20 N",
        titleBn: "গড় বল F = Δp ÷ t = 20 N, এককসহ",
        reason: "Right formula and answer, 20 N.",
        reasonBn: "সূত্র ও উত্তর 20 N ঠিক আছে।",
        quote: "∴ F = 20 N",
        acceptWords: ["20 N", "F = Δp ÷ t"],
      }),
    ],
    feedbackBn:
      "ভরবেগের সূত্র, একক আর হিসাব ঠিক আছে। গড় বল বের করার আগে ভরবেগের পরিবর্তন Δp = 0 − 10 = −10 kg m/s লিখতে হতো, এই ধাপটি বাদ গেছে।",
    feedbackEn:
      "Your formula, unit and working for momentum are right. Before finding the average force, write the change in momentum, Δp = 0 − 10 = −10 kg m/s. That step was missing.",
    rememberBn: "গড় বল = ভরবেগের পরিবর্তন ÷ সময়, F = Δp ÷ t",
    rememberEn: "Average force = change in momentum ÷ time, F = Δp ÷ t",
    handwritingConfidence: 96,
    meaningMatch: 0.9,
    page: 2,
    pages: [2, 3],
  },
  {
    number: 5,
    topic: "Friction",
    topicBn: topicNamesBn.Friction,
    topicId: "Friction",
    noteEn: "Wrote two of the four types",
    questionBn: "ঘর্ষণ কাকে বলে? ঘর্ষণ কত প্রকার ও কী কী? প্রতিটির একটি করে উদাহরণ দাও।",
    questionEn: "What is friction? How many types of friction are there, and what are they? Give an example of each.",
    modelAnswerBn:
      "দুটি বস্তু পরস্পরের সংস্পর্শে থেকে একটির উপর দিয়ে অপরটি চলতে চাইলে বা চললে স্পর্শতলে গতির বিরুদ্ধে যে বাধার সৃষ্টি হয়, তাকে ঘর্ষণ বলে। ঘর্ষণ চার প্রকার: (১) স্থিতি ঘর্ষণ: মেঝেতে রাখা ভারী বাক্স ঠেললেও নড়ে না। (২) পিছলানো ঘর্ষণ: মেঝের উপর দিয়ে বাক্স টেনে নেওয়া। (৩) আবর্ত ঘর্ষণ: রাস্তায় সাইকেলের চাকা গড়িয়ে চলা। (৪) প্রবাহী ঘর্ষণ: পানির মধ্য দিয়ে নৌকা চলা।",
    modelAnswerEn:
      "Friction is the force that opposes motion where two surfaces in contact move, or try to move, over each other. There are four types: (1) static friction: a heavy box on the floor does not move when pushed; (2) sliding friction: dragging a box across the floor; (3) rolling friction: a bicycle wheel rolling on the road; (4) fluid friction: a boat moving through water.",
    rubric: [
      point(1, 1, 1, {
        title: "Defines friction as the force that opposes motion between surfaces in contact",
        short: "Defines friction",
        titleBn: "ঘর্ষণের সংজ্ঞা: স্পর্শতলে গতির বিরুদ্ধে বাধা",
        reason: "Same meaning as your model answer (match 0.84).",
        reasonBn: "ঘর্ষণের সংজ্ঞা ঠিক লিখেছ।",
        quote: "স্পর্শতলে গতির বিপরীতে যে বাধা তৈরি হয়, তাকে ঘর্ষণ বলে",
        acceptWords: ["গতির বিপরীতে", "বাধা", "opposes motion"],
      }),
      point(2, 1, 2, {
        title: "Names the four types: static, sliding, rolling and fluid friction (½ each)",
        short: "Names the four types",
        titleBn: "চার প্রকার ঘর্ষণ: স্থিতি, পিছলানো, আবর্ত ও প্রবাহী (প্রতিটি ½)",
        reason: "Names static and sliding friction. Rolling and fluid friction are missing.",
        reasonBn: "স্থিতি ও পিছলানো ঘর্ষণ লিখেছ, আবর্ত ও প্রবাহী ঘর্ষণ লেখোনি।",
        quote: "(i) স্থিতি ঘর্ষণ … (ii) পিছলানো ঘর্ষণ",
        acceptWords: ["স্থিতি", "পিছলানো", "আবর্ত", "প্রবাহী"],
      }),
      point(3, 0.5, 2, {
        title: "Gives an example of each type (½ each)",
        short: "An example of each",
        titleBn: "প্রতিটি প্রকারের একটি করে উদাহরণ (প্রতিটি ½)",
        reason: "One correct example, for static friction.",
        reasonBn: "শুধু স্থিতি ঘর্ষণের একটি উদাহরণ দিয়েছ।",
        quote: "মেঝেতে রাখা ভারী বাক্স ঠেললেও নড়ে না",
        acceptWords: ["উদাহরণ", "example"],
      }),
    ],
    feedbackBn:
      "ঘর্ষণের সংজ্ঞা ঠিক আছে। ঘর্ষণ চার প্রকার: স্থিতি, পিছলানো, আবর্ত ও প্রবাহী। তুমি দুটি লিখেছ, আর উদাহরণ দিয়েছ একটির। আবর্ত ও প্রবাহী ঘর্ষণ এবং প্রতিটির একটি উদাহরণ শিখে নাও।",
    feedbackEn:
      "Your definition of friction is right. There are four types: static, sliding, rolling and fluid friction. You named two and gave an example for one. Learn rolling and fluid friction, with an example of each.",
    rememberBn: "ঘর্ষণ চার প্রকার: স্থিতি, পিছলানো, আবর্ত ও প্রবাহী।",
    rememberEn: "Friction has four types: static, sliding, rolling and fluid.",
    handwritingConfidence: 88,
    meaningMatch: 0.72,
    page: 3,
    pages: [3],
    doubtfulWord: { word: "পিছলানো", confidence: 64 },
  },
  {
    number: 6,
    topic: "Work and energy",
    topicBn: topicNamesBn["Work and energy"],
    topicId: "Work and energy",
    noteEn: "Definition right, example incomplete",
    questionBn:
      "কাজ ও শক্তির সংজ্ঞা দাও এবং এদের এসআই একক লেখ। একটি উদাহরণ দিয়ে দেখাও, কাজ করলে তা কোন শক্তি হিসেবে জমা থাকে।",
    questionEn:
      "Define work and energy and give their SI unit. Use an example to show what form of energy the work done is stored as.",
    modelAnswerBn:
      "বল প্রয়োগের ফলে বস্তুর বলের দিকে সরণ ঘটলে বল ও বলের দিকে সরণের গুণফলকে কাজ বলে, W = Fs। কাজ করার সামর্থ্যকে শক্তি বলে। কাজ ও শক্তির এসআই একক জুল (J), ১ J = ১ N × ১ m। উদাহরণ: 2 kg ভরের একটি বই মেঝে থেকে 1 m উঁচু টেবিলে তুললে কাজ হয় W = mgh = 2 × 9.8 × 1 = 19.6 J। এই কাজ বইটিতে বিভব শক্তি হিসেবে জমা থাকে।",
    modelAnswerEn:
      "Work is done when a force moves a body in the direction of the force: work = force × displacement, W = Fs. Energy is the ability to do work. Both are measured in joules (J), 1 J = 1 N × 1 m. Example: lifting a 2 kg book 1 m from the floor onto a table does W = mgh = 2 × 9.8 × 1 = 19.6 J of work, which is stored in the book as potential energy.",
    rubric: [
      point(1, 2, 2, {
        title: "Defines work as force × displacement in the direction of the force (W = Fs)",
        short: "Defines work",
        titleBn: "কাজের সংজ্ঞা: বল × বলের দিকে সরণ (W = Fs)",
        reason: "Same meaning as your model answer (match 0.92).",
        reasonBn: "কাজের সংজ্ঞা ও সূত্র ঠিক লিখেছ।",
        quote: "বল ও সরণের গুণফলকে কাজ বলে",
        acceptWords: ["বল × সরণ", "W = Fs", "force × displacement"],
      }),
      point(2, 1, 1, {
        title: "Defines energy as the ability to do work",
        short: "Defines energy",
        titleBn: "শক্তির সংজ্ঞা: কাজ করার সামর্থ্য",
        reason: "Correct definition.",
        reasonBn: "শক্তির সংজ্ঞা ঠিক আছে।",
        quote: "কাজ করার সামর্থ্যকে শক্তি বলে",
        acceptWords: ["কাজ করার সামর্থ্য", "ability to do work"],
      }),
      point(3, 1, 1, {
        title: "Gives the unit of work and energy, the joule (J)",
        short: "Unit joule (J)",
        titleBn: "কাজ ও শক্তির একক জুল (J)",
        reason: "The unit is right.",
        reasonBn: "একক ঠিক লিখেছ।",
        quote: "কাজ ও শক্তির একক জুল (J)",
        acceptWords: ["জুল", "J", "joule"],
      }),
      point(4, 1, 1, {
        title: "Gives an everyday example of work being done",
        short: "An example of work",
        titleBn: "কাজের একটি দৈনন্দিন উদাহরণ",
        reason: "A correct example: lifting a book does work.",
        reasonBn: "বই তোলার উদাহরণটি ঠিক আছে।",
        quote: "একটি বই মেঝে থেকে তুলে টেবিলের উপর রাখলে কাজ হয়",
        acceptWords: ["উদাহরণ", "example"],
      }),
      point(5, 0, 2, {
        title: "Shows the work is stored as potential energy (W = mgh)",
        short: "Work becomes energy",
        titleBn: "কাজ বিভব শক্তি হিসেবে জমা থাকে (W = mgh)",
        reason: "The example stops at \"work is done\" and never says the work is stored as potential energy.",
        reasonBn: "উদাহরণে কাজ হয় বলেছ, কিন্তু এই কাজ যে বিভব শক্তি হিসেবে জমা থাকে তা লেখোনি।",
        quote: "টেবিলের উপর রাখলে কাজ হয়",
        acceptWords: ["বিভব শক্তি", "potential energy", "mgh"],
      }),
    ],
    feedbackBn:
      "কাজ ও শক্তির সংজ্ঞা আর একক ঠিক আছে। উদাহরণে বই তোলার কথা লিখেছ, কিন্তু বলোনি যে এই কাজ বইটিতে বিভব শক্তি হিসেবে জমা থাকে (W = mgh)।",
    feedbackEn:
      "Your definitions of work and energy and their unit are right. Your example lifts a book, but it does not say that the work is stored in the book as potential energy (W = mgh).",
    rememberBn: "কোনো কিছু উঁচুতে তুললে কাজ বিভব শক্তি হিসেবে জমা থাকে: E = mgh",
    rememberEn: "Lifting something stores the work done as potential energy: E = mgh",
    handwritingConfidence: 93,
    meaningMatch: 0.8,
    page: 4,
    pages: [4],
  },
];

export const examQuestions: ExamQuestion[] = content.map((c) => {
  const answer = nusratAnswers.find((a) => a.number === c.number)!;
  return {
    ...c,
    title: answer.title,
    titleBn: answer.titleBn,
    marks: answer.max,
    awarded: answer.awarded,
    state: answer.state,
    noteBn: answer.noteBn,
  };
});

/** A question by its number (1 to 6). */
export function examQuestion(number: number): ExamQuestion {
  const q = examQuestions.find((x) => x.number === number);
  if (!q) throw new Error(`There is no question ${number} on this paper.`);
  return q;
}

/** Live marks: awarded per rubric point, in rubric order, by question number. */
export type QuestionMarks = Record<number, readonly number[]>;

/** Rubrix's suggested marks, point by point: the starting value of every review. */
export const defaultMarks: Record<number, number[]> = Object.fromEntries(
  examQuestions.map((q) => [q.number, q.rubric.map((p) => p.awarded)]),
);

/** A question's total from live marks; questions with no live marks use the suggested ones. */
export function questionTotal(marks: Readonly<QuestionMarks>, number: number): number {
  const points = marks[number] ?? defaultMarks[number] ?? [];
  return sumBy(points, (v) => v);
}

/** The script's total out of 30 from live marks. */
export function scriptTotal(marks: Readonly<QuestionMarks>): number {
  return sumBy(examQuestions, (q) => questionTotal(marks, q.number));
}
