// Copy for the landing pages, one dictionary per language:
//   en: "01 Landing Page" in doc/SmartScriptGrader.pen, word for word (route /).
//   bn: "09 Landing Page (Bangla)", written for Bangladeshi teachers (route /bn/).
// Both routes render the same components; each component reads its slice of
// landing[lang]. Tones map to the colour tokens in globals.css.

import { annualExam, nusrat, q3, type RubricPoint } from "./demo";
import { formatBanglaMark, formatHandMark, formatMark, toBanglaDigits } from "@/lib/marks";

export type Lang = "en" | "bn";
export type Tone = "pen" | "sun" | "teal" | "sky" | "berry" | "ok";

export const REPO_URL = "https://github.com/ALPHAMAN-0/Rubrix.Smart_Script_Grader";
export const ISSUES_URL = `${REPO_URL}/issues`;

export const LANDING_PATH: Record<Lang, string> = { en: "/", bn: "/bn/" };
export const SIGN_IN_PATH = "/signin/";
export const TEACHER_PATH = "/teacher/";
export const REVIEW_PATH = "/teacher/review/";

/** Section ids the nav anchors land on; the same in both languages. */
export type SectionId = "how" | "teachers" | "students" | "bangla" | "impact";

interface Point {
  tone: Tone;
  text: string;
}

export interface LandingCopy {
  nav: {
    links: readonly { label: string; id: SectionId }[];
    mainLabel: string;
    sectionsLabel: string;
    menu: string;
    signIn: string;
    demo: string;
    /** The language switch: the other language's page, named in that language. */
    other: { lang: Lang; label: string; href: string };
  };
  hero: {
    eyebrow: string;
    /** The h1 reads `line1 before underlined`; the red pen underlines the last part. */
    title: { line1: string; before: string; underlined: string };
    sub: string;
    /** One line in the other language, under the sub. */
    alt: { lang: Lang; text: string };
    demo: string;
    how: string;
    factsLabel: string;
    facts: readonly [string, string, string];
    sheetLabel?: string;
    reading: string;
    sure: (percent: number) => string;
  };
  markCard: {
    heading: string;
    suggestedTotal: string;
    mark: (value: number) => string;
    point: (point: RubricPoint) => string;
    pointValue: (point: RubricPoint) => string;
    accept: (marks: string) => string;
    accepted: string;
    open: string;
    /** Bangla digits are missing from the mono font, so Bangla numbers use the UI font. */
    numberFont: "font-mono" | "font-ui";
  };
  problem: {
    eyebrow: string;
    heading: string;
    body: string;
    items: readonly { number: string; tone: Tone; title: string; detail: string }[];
  };
  how: {
    eyebrow: string;
    heading: string;
    body: string;
    stepLabel: (n: number) => string;
    steps: readonly { tone: Tone; title: string; detail: string }[];
    gate: string;
  };
  teachers: { eyebrow: string; heading: string; body: string; points: readonly Point[] };
  bangla: {
    eyebrow: string;
    heading: string;
    body: string;
    points: readonly Point[];
    wrote: string;
    where: (line: number) => string;
    read: string;
    /** "Check one word: “<word>” is 71% sure, so you see it first." around the word. */
    check: { before: string; after: (confidence: number) => string };
    writtenSr: string;
    readAsSr: string;
    kept: string;
  };
  students: {
    eyebrow: string;
    heading: string;
    body: string;
    points: readonly Point[];
    resultPhone: string;
    feedbackPhone: string;
  };
  impact: {
    eyebrow: string;
    heading: string;
    body: string;
    targets: readonly { tag: string; tone: Tone; title: string; detail: string }[];
    measuresTitle: string;
    measures: readonly {
      icon: "timer" | "check-check" | "message-square-text" | "trending-up";
      tone: Tone;
      text: string;
    }[];
  };
  cta: { heading: string; body: (scripts: number) => string; demo: string; project: string };
  footer: {
    label: string;
    tagline: string;
    how: string;
    contact: string;
    github: string;
    note: string;
  };
}

const en: LandingCopy = {
  nav: {
    links: [
      { label: "How it works", id: "how" },
      { label: "For teachers", id: "teachers" },
      { label: "For students", id: "students" },
      { label: "Bangla", id: "bangla" },
      { label: "Impact", id: "impact" },
    ],
    mainLabel: "Main",
    sectionsLabel: "Sections",
    menu: "Menu",
    signIn: "Sign in",
    demo: "Try the demo",
    other: { lang: "bn", label: "বাংলা", href: LANDING_PATH.bn },
  },
  hero: {
    eyebrow: "For teachers who mark handwritten exams",
    title: { line1: "Handwritten scripts,", before: "marked with", underlined: "reasons." },
    sub: "Rubrix reads your students' handwritten Bangla and English answers, marks them against your own rubric, and explains every mark. Nothing reaches students until you approve it.",
    alt: { lang: "bn", text: "হাতে লেখা খাতা, আপনার রুব্রিকে মূল্যায়ন। প্রতিটি নম্বরের পাশে কারণ, আর শেষ সিদ্ধান্ত আপনার।" },
    demo: "Try the demo exam",
    how: "See how it works",
    factsLabel: "What Rubrix works with",
    facts: ["Phone photos or scans", "Bangla and English", "You approve every mark"],
    reading: "Handwriting read",
    sure: (percent) => `${percent}% sure`,
  },
  markCard: {
    heading: `Question ${q3.number} · ${q3.topic}`,
    suggestedTotal: "Suggested total",
    mark: formatMark,
    point: (point) => point.short,
    pointValue: (point) => `${formatHandMark(point.awarded)} of ${point.max}`,
    accept: (marks) => `Accept ${marks} marks`,
    accepted: "Accepted in this demo. Nothing is sent.",
    open: "Open this script",
    numberFont: "font-mono",
  },
  problem: {
    eyebrow: "The problem",
    heading: "After every exam, a stack of scripts and a score with no reasons.",
    body: "Marking is still done almost entirely by hand. It takes teachers days, marks drift between examiners, and students rarely find out where their marks went.",
    items: [
      {
        number: "01",
        tone: "pen",
        title: "Hours of marking, by hand",
        detail: "Teachers mark large numbers of handwritten scripts after every exam, almost entirely by hand.",
      },
      {
        number: "02",
        tone: "sun",
        title: "Marks that depend on the examiner",
        detail: "The same answer can get different marks from different examiners, or from the same examiner on a different day.",
      },
      {
        number: "03",
        tone: "teal",
        title: "A number, but no reasons",
        detail: "Students see a score, but rarely learn what went wrong or how to write a better answer.",
      },
    ],
  },
  how: {
    eyebrow: "How it works",
    heading: "From a pile of scripts to feedback for every student",
    body: "Rubrix does the reading and the first pass of marking. You stay in charge of the marks.",
    stepLabel: (n) => `Step ${n}`,
    steps: [
      { tone: "pen", title: "Set your rubric", detail: "Add the questions, a model answer for each, and how the marks are split." },
      { tone: "sun", title: "Upload the scripts", detail: "Photos from any phone camera, or scanned PDFs." },
      { tone: "teal", title: "Clean the pages", detail: "Skewed pages are straightened, shadows removed and contrast improved." },
      { tone: "sky", title: "Read the handwriting", detail: "Bangla and English handwriting becomes text. Unclear words are flagged." },
      { tone: "berry", title: "Suggest marks, with reasons", detail: "Each answer is checked against every rubric point, with a reason for each mark." },
      { tone: "ok", title: "You review and release", detail: "Approve or change any mark. Students get feedback, you get class analytics." },
    ],
    gate: "Step 6 is never skipped. Marks and feedback reach students only after you approve them.",
  },
  teachers: {
    eyebrow: "For teachers",
    heading: "You have the last word on every mark",
    body: "Rubrix suggests, you decide. Each suggestion shows its working, so checking a script is quick and changing a mark takes one tap.",
    points: [
      { tone: "pen", text: "The student's handwriting sits beside each suggested mark." },
      { tone: "sun", text: "Every mark points to its rubric point, with a quote from the answer." },
      { tone: "teal", text: "Change any mark with a tap. Your mark is the one students see." },
      { tone: "sky", text: "Words Rubrix could not read clearly are flagged for you first." },
    ],
  },
  bangla: {
    eyebrow: "Built for Bangla",
    heading: "Reads Bangla the way students write it",
    body: "Answers in Bangladeshi classrooms mix Bangla, English and formulas on the same line. Rubrix is built around that, not adapted to it.",
    points: [
      { tone: "sun", text: "Bangla and English handwriting, and the formulas in between." },
      {
        tone: "teal",
        text: "Answers are compared with your model answer by meaning, so a correct answer in other words still earns its marks.",
      },
      { tone: "sky", text: "Feedback in Bangla or English, set for each class." },
      { tone: "berry", text: "Bangla numerals and fonts across the student app." },
    ],
    wrote: "What the student wrote",
    where: (line) => `${nusrat.name} · Page 2, line ${line}`,
    read: "What Rubrix read",
    check: { before: "Check one word: “", after: (confidence) => `” is ${confidence}% sure, so you see it first.` },
    writtenSr: "Written: ",
    readAsSr: "Read as: ",
    kept: "Mixed script kept",
  },
  students: {
    eyebrow: "For students",
    heading: "Students see where their marks went",
    body: "Results arrive in Bangla first, with marks for every question and feedback their teacher has approved.",
    points: [
      { tone: "sky", text: "Marks for every question, with the teacher's approval shown." },
      { tone: "berry", text: "Their own handwriting, with the red marks that explain each point." },
      { tone: "ok", text: "A short practice set built from the rubric points they lost." },
      { tone: "pen", text: "Progress across exams, so they can see what improved." },
    ],
    resultPhone: `Phone showing ${nusrat.name}'s result in Bangla`,
    feedbackPhone: `Phone showing ${nusrat.name}'s feedback on question ${q3.number}`,
  },
  impact: {
    eyebrow: "Why it matters",
    heading: "Better feedback for students, more time for teachers",
    body: "Rubrix supports SDG 4, Quality Education, through targets 4.1 and 4.c.",
    targets: [
      {
        tag: "SDG 4.1",
        tone: "sun",
        title: "Learning outcomes",
        detail: "Detailed feedback on every answer and weak-topic tracking help students learn from their mistakes and improve their results.",
      },
      {
        tag: "SDG 4.c",
        tone: "teal",
        title: "Teachers",
        detail:
          "Less time on marking frees teachers to teach and support more students. Rubric-based marking and class analytics help them grade consistently and see where their class needs help.",
      },
    ],
    measuresTitle: "How we will measure it",
    measures: [
      { icon: "timer", tone: "teal", text: "Time to mark one script, with and without Rubrix" },
      { icon: "check-check", tone: "sky", text: "Agreement between suggested marks and the marks teachers approve" },
      { icon: "message-square-text", tone: "berry", text: "Share of students who get written feedback on every answer" },
      { icon: "trending-up", tone: "ok", text: "Change in scores on each student's weakest topics across exams" },
    ],
  },
  cta: {
    heading: "See it on a real exam",
    body: (scripts) =>
      `Open a sample ${annualExam.subject} exam with ${scripts} marked scripts. Review one, change a mark, and see exactly what the student receives.`,
    demo: "Open the demo exam",
    project: "View the project",
  },
  footer: {
    label: "Footer",
    tagline: "Smart Script Grader",
    how: "How it works",
    contact: "Contact",
    github: "GitHub",
    note: "Screens show sample data. All names are fictional.",
  },
};

const bn: LandingCopy = {
  nav: {
    links: [
      { label: "কীভাবে কাজ করে", id: "how" },
      { label: "শিক্ষকদের জন্য", id: "teachers" },
      { label: "শিক্ষার্থীদের জন্য", id: "students" },
      { label: "বাংলা", id: "bangla" },
      { label: "প্রভাব", id: "impact" },
    ],
    mainLabel: "প্রধান",
    sectionsLabel: "পাতার অংশ",
    menu: "মেনু",
    signIn: "সাইন ইন",
    demo: "ডেমো দেখুন",
    other: { lang: "en", label: "English", href: LANDING_PATH.en },
  },
  hero: {
    eyebrow: "যাঁরা হাতে লেখা খাতা দেখেন, সেই শিক্ষকদের জন্য",
    title: { line1: "হাতে লেখা খাতা,", before: "নম্বর", underlined: "কারণসহ।" },
    sub: "Rubrix আপনার শিক্ষার্থীদের হাতে লেখা বাংলা ও ইংরেজি উত্তর পড়ে, আপনার নিজের রুব্রিক মেনে নম্বর দেয় এবং প্রতিটি নম্বরের কারণ জানায়। আপনি অনুমোদন না দেওয়া পর্যন্ত কিছুই শিক্ষার্থীর কাছে পৌঁছায় না।",
    alt: {
      lang: "en",
      text: "Handwritten scripts, marked against your rubric. A reason beside every mark, and the final say is yours.",
    },
    demo: "ডেমো পরীক্ষা দেখুন",
    how: "কীভাবে কাজ করে দেখুন",
    factsLabel: "Rubrix যা নিয়ে কাজ করে",
    facts: ["ফোনের ছবি বা স্ক্যান", "বাংলা ও ইংরেজি", "প্রতিটি নম্বর আপনার অনুমোদনে"],
    sheetLabel: `${nusrat.nameBn}ের উত্তর, প্রশ্ন ${toBanglaDigits(q3.number)}, পৃষ্ঠা ২`,
    reading: "হাতের লেখা পড়া হয়েছে",
    sure: (percent) => `${toBanglaDigits(percent)}% নিশ্চিত`,
  },
  markCard: {
    heading: `প্রশ্ন ${toBanglaDigits(q3.number)} · নিউটনের গতিসূত্র`,
    suggestedTotal: "প্রস্তাবিত মোট",
    mark: (value) => toBanglaDigits(formatMark(value)),
    point: (point) => point.titleBn,
    pointValue: (point) => `${formatBanglaMark(point.awarded)} / ${toBanglaDigits(point.max)}`,
    accept: (marks) => `${marks} নম্বর গ্রহণ করুন`,
    accepted: "ডেমোতে গ্রহণ করা হলো। কিছুই পাঠানো হয়নি।",
    open: "খাতাটি খুলুন",
    numberFont: "font-ui",
  },
  problem: {
    eyebrow: "সমস্যাটা কোথায়",
    heading: "প্রতিটি পরীক্ষার পর খাতার স্তূপ, আর কারণ ছাড়া শুধু একটি নম্বর।",
    body: "খাতা দেখা এখনো প্রায় পুরোটাই হাতে হয়। এতে শিক্ষকদের কয়েক দিন লেগে যায়, পরীক্ষকভেদে নম্বর ওঠানামা করে, আর শিক্ষার্থীরা খুব কমই জানতে পারে তাদের নম্বর কোথায় কাটা গেল।",
    items: [
      {
        number: "০১",
        tone: "pen",
        title: "ঘণ্টার পর ঘণ্টা হাতে খাতা দেখা",
        detail: "প্রতিটি পরীক্ষার পর শিক্ষকদের অসংখ্য হাতে লেখা খাতা দেখতে হয়, আর তার প্রায় সবটাই নিজ হাতে।",
      },
      {
        number: "০২",
        tone: "sun",
        title: "পরীক্ষক বদলালে নম্বরও বদলায়",
        detail: "একই উত্তর ভিন্ন ভিন্ন পরীক্ষকের কাছে ভিন্ন নম্বর পেতে পারে, এমনকি একই পরীক্ষকের কাছেও অন্য দিনে।",
      },
      {
        number: "০৩",
        tone: "teal",
        title: "নম্বর আছে, কারণ নেই",
        detail: "শিক্ষার্থীরা নম্বর দেখে, কিন্তু কোথায় ভুল হলো বা কীভাবে আরও ভালো উত্তর লেখা যায়, তা খুব কমই জানতে পারে।",
      },
    ],
  },
  how: {
    eyebrow: "কীভাবে কাজ করে",
    heading: "খাতার স্তূপ থেকে প্রত্যেক শিক্ষার্থীর হাতে মন্তব্য",
    body: "খাতা পড়া আর প্রথম দফার মূল্যায়ন করে Rubrix। নম্বরের দায়িত্ব থাকে আপনার হাতেই।",
    stepLabel: (n) => `ধাপ ${toBanglaDigits(n)}`,
    steps: [
      { tone: "pen", title: "রুব্রিক ঠিক করুন", detail: "প্রশ্ন, প্রতিটির নমুনা উত্তর আর নম্বর কীভাবে ভাগ হবে, তা যোগ করুন।" },
      { tone: "sun", title: "খাতা আপলোড করুন", detail: "যেকোনো ফোনের ক্যামেরায় তোলা ছবি, বা স্ক্যান করা PDF।" },
      { tone: "teal", title: "পাতা পরিষ্কার করা", detail: "বাঁকা পাতা সোজা হয়, ছায়া সরে যায় আর লেখা আরও স্পষ্ট হয়।" },
      { tone: "sky", title: "হাতের লেখা পড়া", detail: "বাংলা ও ইংরেজি হাতের লেখা টাইপ করা লেখায় রূপ নেয়। অস্পষ্ট শব্দ চিহ্নিত হয়।" },
      {
        tone: "berry",
        title: "কারণসহ নম্বরের প্রস্তাব",
        detail: "প্রতিটি উত্তর রুব্রিকের প্রতিটি পয়েন্টের সঙ্গে মিলিয়ে দেখা হয়, প্রতিটি নম্বরের পাশে থাকে কারণ।",
      },
      {
        tone: "ok",
        title: "আপনি দেখে প্রকাশ করেন",
        detail: "যেকোনো নম্বর অনুমোদন করুন বা বদলে দিন। শিক্ষার্থীরা পায় মন্তব্য, আপনি পান পুরো ক্লাসের বিশ্লেষণ।",
      },
    ],
    gate: "ধাপ ৬ কখনো বাদ যায় না। আপনি অনুমোদন দেওয়ার পরই নম্বর আর মন্তব্য শিক্ষার্থীর কাছে পৌঁছায়।",
  },
  teachers: {
    eyebrow: "শিক্ষকদের জন্য",
    heading: "প্রতিটি নম্বরে শেষ কথা আপনার",
    body: "Rubrix প্রস্তাব দেয়, সিদ্ধান্ত নেন আপনি। প্রতিটি প্রস্তাবের পেছনের যুক্তি দেখা যায়, তাই খাতা মিলিয়ে দেখা দ্রুত হয়, আর নম্বর বদলাতে লাগে একটি ট্যাপ।",
    points: [
      { tone: "pen", text: "প্রতিটি প্রস্তাবিত নম্বরের পাশেই থাকে শিক্ষার্থীর হাতের লেখা।" },
      { tone: "sun", text: "প্রতিটি নম্বর তার রুব্রিক পয়েন্ট দেখায়, সঙ্গে উত্তর থেকে উদ্ধৃতি।" },
      { tone: "teal", text: "এক ট্যাপে যেকোনো নম্বর বদলান। শিক্ষার্থীরা দেখে আপনার দেওয়া নম্বরই।" },
      { tone: "sky", text: "যে শব্দ Rubrix স্পষ্ট পড়তে পারেনি, সেগুলো আগে আপনাকে দেখানো হয়।" },
    ],
  },
  bangla: {
    eyebrow: "বাংলার জন্য তৈরি",
    heading: "শিক্ষার্থীরা যেভাবে লেখে, সেভাবেই বাংলা পড়ে",
    body: "বাংলাদেশের ক্লাসরুমে একই লাইনে বাংলা, ইংরেজি আর সূত্র মিশে থাকে। Rubrix শুরু থেকেই এটা মাথায় রেখে তৈরি, পরে জোড়াতালি দিয়ে নয়।",
    points: [
      { tone: "sun", text: "বাংলা ও ইংরেজি হাতের লেখা, আর তার মাঝের সূত্রও।" },
      {
        tone: "teal",
        text: "উত্তর আপনার নমুনা উত্তরের সঙ্গে অর্থ ধরে মেলানো হয়, তাই নিজের ভাষায় লেখা সঠিক উত্তরও প্রাপ্য নম্বর পায়।",
      },
      { tone: "sky", text: "মন্তব্য বাংলায় বা ইংরেজিতে, প্রতিটি ক্লাসের জন্য আলাদা করে ঠিক করা যায়।" },
      { tone: "berry", text: "শিক্ষার্থীদের অ্যাপে সবখানে বাংলা সংখ্যা ও বাংলা ফন্ট।" },
    ],
    wrote: "শিক্ষার্থী যা লিখেছে",
    where: (line) => `${nusrat.nameBn} · পৃষ্ঠা ২, লাইন ${toBanglaDigits(line)}`,
    read: "Rubrix যা পড়েছে",
    check: {
      before: "একটি শব্দ মিলিয়ে নিন: “",
      after: (confidence) => `” পড়ায় ${toBanglaDigits(confidence)}% নিশ্চিত, তাই এটি আগে দেখানো হচ্ছে।`,
    },
    writtenSr: "যা লেখা: ",
    readAsSr: "যা পড়া হলো: ",
    kept: "মিশ্র লেখা অক্ষুণ্ণ",
  },
  students: {
    eyebrow: "শিক্ষার্থীদের জন্য",
    heading: "শিক্ষার্থীরা দেখতে পায় নম্বর কোথায় কাটা গেল",
    body: "ফল আসে আগে বাংলায়, প্রতিটি প্রশ্নের নম্বর আর শিক্ষকের অনুমোদিত মন্তব্যসহ।",
    points: [
      { tone: "sky", text: "প্রতিটি প্রশ্নের নম্বর, সঙ্গে শিক্ষকের অনুমোদনের চিহ্ন।" },
      { tone: "berry", text: "নিজের হাতের লেখার ওপর লাল কালির দাগ, যা প্রতিটি পয়েন্ট বুঝিয়ে দেয়।" },
      { tone: "ok", text: "যে রুব্রিক পয়েন্টে নম্বর কাটা গেছে, সেগুলো থেকে ছোট একটি অনুশীলনী।" },
      { tone: "pen", text: "পরীক্ষা থেকে পরীক্ষায় অগ্রগতি, যাতে বোঝা যায় কোথায় উন্নতি হলো।" },
    ],
    resultPhone: `ফোনে ${nusrat.nameBn}ের ফল, বাংলায়`,
    feedbackPhone: `ফোনে প্রশ্ন ${toBanglaDigits(q3.number)}-এ ${nusrat.nameBn}ের জন্য মন্তব্য`,
  },
  impact: {
    eyebrow: "কেন জরুরি",
    heading: "শিক্ষার্থীদের জন্য ভালো মন্তব্য, শিক্ষকদের জন্য বাড়তি সময়",
    body: "Rubrix মানসম্মত শিক্ষা (SDG 4)-এর 4.1 ও 4.c লক্ষ্যমাত্রা অর্জনে সহায়তা করে।",
    targets: [
      {
        tag: "SDG 4.1",
        tone: "sun",
        title: "শিখনফল",
        detail: "প্রতিটি উত্তরে বিস্তারিত মন্তব্য আর দুর্বল বিষয়ের খোঁজ রাখায় শিক্ষার্থীরা ভুল থেকে শেখে এবং ফল ভালো করে।",
      },
      {
        tag: "SDG 4.c",
        tone: "teal",
        title: "শিক্ষক",
        detail:
          "খাতা দেখায় সময় কম লাগলে শিক্ষকেরা পড়ানো আর আরও বেশি শিক্ষার্থীর পাশে দাঁড়ানোর সময় পান। রুব্রিকভিত্তিক মূল্যায়ন ও ক্লাসের বিশ্লেষণ তাঁদের একই মানদণ্ডে নম্বর দিতে এবং ক্লাসের কোথায় সাহায্য দরকার তা বুঝতে সহায়তা করে।",
      },
    ],
    measuresTitle: "যেভাবে আমরা পরিমাপ করব",
    measures: [
      { icon: "timer", tone: "teal", text: "একটি খাতা দেখতে কত সময় লাগে, Rubrix দিয়ে ও Rubrix ছাড়া" },
      { icon: "check-check", tone: "sky", text: "প্রস্তাবিত নম্বর আর শিক্ষকের অনুমোদিত নম্বরের মধ্যে মিল" },
      { icon: "message-square-text", tone: "berry", text: "কত শতাংশ শিক্ষার্থী প্রতিটি উত্তরে লিখিত মন্তব্য পায়" },
      { icon: "trending-up", tone: "ok", text: "পরীক্ষা থেকে পরীক্ষায় প্রত্যেক শিক্ষার্থীর সবচেয়ে দুর্বল বিষয়ে নম্বরের পরিবর্তন" },
    ],
  },
  cta: {
    heading: "একটি আসল পরীক্ষায় দেখুন",
    body: (scripts) =>
      `${toBanglaDigits(scripts)}টি মূল্যায়ন করা খাতাসহ একটি নমুনা পদার্থবিজ্ঞান পরীক্ষা খুলুন। একটি খাতা দেখুন, একটি নম্বর বদলান, আর দেখুন শিক্ষার্থী ঠিক কী পায়।`,
    demo: "ডেমো পরীক্ষা খুলুন",
    project: "প্রকল্পটি দেখুন",
  },
  footer: {
    label: "ফুটার",
    tagline: "স্মার্ট খাতা মূল্যায়ন",
    how: "কীভাবে কাজ করে",
    contact: "যোগাযোগ",
    github: "GitHub",
    note: "স্ক্রিনে নমুনা তথ্য দেখানো হয়েছে। সব নাম কাল্পনিক।",
  },
};

export const landing: Record<Lang, LandingCopy> = { en, bn };

/** Metadata shared by both landing routes: each page points at the other language. */
export const LANDING_ALTERNATES = { languages: { en: LANDING_PATH.en, bn: LANDING_PATH.bn } };

export const BN_META = {
  title: "Rubrix: হাতে লেখা খাতা, নম্বর কারণসহ",
  description:
    "Rubrix শিক্ষার্থীদের হাতে লেখা বাংলা ও ইংরেজি উত্তর পড়ে, শিক্ষকের নিজের রুব্রিক মেনে নম্বর দেয় এবং প্রতিটি নম্বরের কারণ জানায়। প্রতিটি নম্বর চূড়ান্ত করেন শিক্ষক নিজেই।",
} as const;
