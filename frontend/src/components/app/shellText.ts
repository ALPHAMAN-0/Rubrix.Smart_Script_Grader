import { annualExam, school, sectionA, teacher, teacherExams } from "@/data/demo";
import type { InterfaceLanguage } from "@/lib/settings";
import { toBanglaDigits } from "@/lib/marks";

/*
 * The app shell's words in both interface languages: the sidebar, the icon rail,
 * the phone menu and the workspace menu. The screens themselves stay in English
 * (the student screens are in Bangla), as the Settings dialog says.
 */

export type NavKey = "home" | "exams" | "upload" | "review" | "students" | "analytics";

export interface ShellClass {
  name: string;
  note: string;
  href: string;
}

export interface ShellText {
  nav: Record<NavKey, string>;
  navLabel: string;
  waiting: (count: number) => string;
  count: (count: number) => string;
  workspaceRole: string;
  workspaceButton: string;
  languageGroup: string;
  settings: string;
  openMenu: string;
  closeMenu: string;
  teacherName: string;
  teacherRole: string;
  schoolGroup: string;
  classesGroup: string;
  classes: ShellClass[];
}

const classTest3 = teacherExams.find((e) => e.name === "Class test 3")!;

const HREF = { sectionB: "/teacher/students/", sectionA: "/teacher/upload/", class10: "/teacher/exams/" } as const;

const EN: ShellText = {
  nav: {
    home: "Home",
    exams: "Exams & rubrics",
    upload: "Upload scripts",
    review: "Review",
    students: "Students",
    analytics: "Analytics",
  },
  navLabel: "Teacher workspace",
  waiting: (n) => `${n} scripts waiting`,
  count: (n) => String(n),
  workspaceRole: school.workspace,
  workspaceButton: `Workspace: ${school.name}`,
  languageGroup: "Interface language",
  settings: "Settings",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  teacherName: teacher.name,
  teacherRole: `${teacher.subject} · ${teacher.classLabel}`,
  schoolGroup: "School",
  classesGroup: "Your classes",
  classes: [
    { name: "Class 9, Section B", note: `${annualExam.scripts} students · Annual exam in review`, href: HREF.sectionB },
    { name: sectionA.label, note: `${sectionA.students} students · scripts uploading`, href: HREF.sectionA },
    { name: "Class 10, Section A", note: `${classTest3.total} students · Class test 3 released`, href: HREF.class10 },
  ],
};

const bn = (n: number) => toBanglaDigits(n);

const BN: ShellText = {
  nav: {
    home: "হোম",
    exams: "পরীক্ষা ও রুব্রিক",
    upload: "খাতা আপলোড",
    review: "যাচাই",
    students: "শিক্ষার্থী",
    analytics: "বিশ্লেষণ",
  },
  navLabel: "শিক্ষকের কর্মক্ষেত্র",
  waiting: (n) => `${bn(n)}টি খাতা অপেক্ষায়`,
  count: bn,
  workspaceRole: "শিক্ষকের কর্মক্ষেত্র",
  workspaceButton: `কর্মক্ষেত্র: ${school.name}`,
  languageGroup: "ইন্টারফেসের ভাষা",
  settings: "সেটিংস",
  openMenu: "মেনু খুলুন",
  closeMenu: "মেনু বন্ধ করুন",
  teacherName: teacher.nameBn,
  teacherRole: "পদার্থবিজ্ঞান · নবম শ্রেণি",
  schoolGroup: "স্কুল",
  classesGroup: "আপনার শ্রেণি",
  classes: [
    { name: "নবম শ্রেণি, শাখা খ", note: `${bn(annualExam.scripts)} জন শিক্ষার্থী · বার্ষিক পরীক্ষার যাচাই চলছে`, href: HREF.sectionB },
    { name: "নবম শ্রেণি, শাখা ক", note: `${bn(sectionA.students)} জন শিক্ষার্থী · খাতা আপলোড চলছে`, href: HREF.sectionA },
    { name: "দশম শ্রেণি, শাখা ক", note: `${bn(classTest3.total)} জন শিক্ষার্থী · ক্লাস টেস্ট ৩-এর ফল প্রকাশিত`, href: HREF.class10 },
  ],
};

export const SHELL_TEXT: Record<InterfaceLanguage, ShellText> = { en: EN, bn: BN };

/** `lang` for text in the interface language (English is the page's own language). */
export const langAttr = (language: InterfaceLanguage) => (language === "bn" ? "bn" : undefined);
