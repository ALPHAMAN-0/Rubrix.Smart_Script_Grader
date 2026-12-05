// Copy for "01 Landing Page" in doc/SmartScriptGrader.pen, word for word.
// Tones map to the colour tokens in globals.css.

export type Tone = "pen" | "sun" | "teal" | "sky" | "berry" | "ok";

export const REPO_URL = "https://github.com/ALPHAMAN-0/Rubrix.Smart_Script_Grader";
export const ISSUES_URL = `${REPO_URL}/issues`;

/** In-page anchors: nav label and the id of the section it lands on. */
export const sectionLinks = [
  { label: "How it works", id: "how" },
  { label: "For teachers", id: "teachers" },
  { label: "For students", id: "students" },
  { label: "Bangla", id: "bangla" },
  { label: "Impact", id: "impact" },
] as const;

export const BANGLA_COMING_SOON = "বাংলা সংস্করণ শিগগিরই আসছে।";

export const hero = {
  eyebrow: "For teachers who mark handwritten exams",
  sub: "Rubrix reads your students' handwritten Bangla and English answers, marks them against your own rubric, and explains every mark. Nothing reaches students until you approve it.",
  subBn: "হাতে লেখা খাতা, আপনার রুব্রিকে মূল্যায়ন। প্রতিটি নম্বরের পাশে কারণ, আর শেষ সিদ্ধান্ত আপনার।",
} as const;

export const problems = [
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
] as const;

export const steps = [
  { tone: "pen", title: "Set your rubric", detail: "Add the questions, a model answer for each, and how the marks are split." },
  { tone: "sun", title: "Upload the scripts", detail: "Photos from any phone camera, or scanned PDFs." },
  { tone: "teal", title: "Clean the pages", detail: "Skewed pages are straightened, shadows removed and contrast improved." },
  { tone: "sky", title: "Read the handwriting", detail: "Bangla and English handwriting becomes text. Unclear words are flagged." },
  { tone: "berry", title: "Suggest marks, with reasons", detail: "Each answer is checked against every rubric point, with a reason for each mark." },
  { tone: "ok", title: "You review and release", detail: "Approve or change any mark. Students get feedback, you get class analytics." },
] as const;

export const REVIEW_GATE = "Step 6 is never skipped. Marks and feedback reach students only after you approve them.";

export const teacherPoints = [
  { tone: "pen", text: "The student's handwriting sits beside each suggested mark." },
  { tone: "sun", text: "Every mark points to its rubric point, with a quote from the answer." },
  { tone: "teal", text: "Change any mark with a tap. Your mark is the one students see." },
  { tone: "sky", text: "Words Rubrix could not read clearly are flagged for you first." },
] as const;

export const banglaPoints = [
  { tone: "sun", text: "Bangla and English handwriting, and the formulas in between." },
  {
    tone: "teal",
    text: "Answers are compared with your model answer by meaning, so a correct answer in other words still earns its marks.",
  },
  { tone: "sky", text: "Feedback in Bangla or English, set for each class." },
  { tone: "berry", text: "Bangla numerals and fonts across the student app." },
] as const;

export const studentPoints = [
  { tone: "sky", text: "Marks for every question, with the teacher's approval shown." },
  { tone: "berry", text: "Their own handwriting, with the red marks that explain each point." },
  { tone: "ok", text: "A short practice set built from the rubric points they lost." },
  { tone: "pen", text: "Progress across exams, so they can see what improved." },
] as const;

export const sdgTargets = [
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
] as const;

export const measures = [
  { icon: "timer", tone: "teal", text: "Time to mark one script, with and without Rubrix" },
  { icon: "check-check", tone: "sky", text: "Agreement between suggested marks and the marks teachers approve" },
  { icon: "message-square-text", tone: "berry", text: "Share of students who get written feedback on every answer" },
  { icon: "trending-up", tone: "ok", text: "Change in scores on each student's weakest topics across exams" },
] as const;

export const FOOTER_NOTE = "Screens show sample data. All names are fictional.";
