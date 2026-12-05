"use client";

import Link from "next/link";
import { BookOpenCheck, ChevronRight, LogOut, School, Smartphone, TrendingUp } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/Button";
import { nusrat, school } from "@/data/demo";
import { practiceSetSummary, scorePractice } from "@/data/practice";
import {
  EMPTY_PRACTICE,
  examNamesBn,
  formatSentAt,
  NO_MESSAGES,
  nusratHistory,
  practiceSet,
  questionHref,
  studentClass,
  studentRoutes,
  subject,
  type PracticeState,
  type StudentLanguage,
} from "@/data/student";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";
import { digits, TAP_44 } from "./format";
import { LanguageToggle, StudentAppBar } from "./StudentAppBar";
import { TabBar } from "./TabBar";
import { useStudentLanguage } from "./useStudentLanguage";

const latest = nusratHistory[nusratHistory.length - 1];
const before = nusratHistory[nusratHistory.length - 2];
const OUT_OF = latest.outOf;

function copyFor(lang: StudentLanguage) {
  const n = (value: number) => digits(lang, value);
  if (lang === "en") {
    return {
      title: "Me",
      name: nusrat.name,
      classLine: `Roll ${n(nusrat.roll)} · ${studentClass.en}`,
      marksTitle: "This year's exams",
      marksHint: `${subject.en} · out of ${n(OUT_OF)}`,
      chartLabel: `This year's exam marks, out of ${n(OUT_OF)}`,
      exam: (name: string) => name,
      trend: `${n(latest.score)} in the ${latest.exam} exam, ${n(latest.score - before.score)} more than ${before.exam}`,
      practiceTitle: "Practice",
      topic: practiceSetSummary.topicId,
      notStarted: `Not started yet · ${n(practiceSet.questions)} questions, about ${n(practiceSet.minutes)} minutes`,
      start: "Start practice",
      inProgress: (answered: number, total: number) => `You have answered ${n(answered)} of ${n(total)}, not checked yet`,
      carryOn: "Carry on",
      scored: (right: number, total: number, percent: number) => `${n(right)} of ${n(total)} right · ${n(percent)}%`,
      again: "Do it again",
      againMore: " (practice)",
      messagesTitle: "Questions you sent to your teacher",
      messagesCount: (count: number) => `${n(count)} ${count === 1 ? "question" : "questions"}`,
      demoNote: "This demo sends no messages. Your questions are kept only on this phone; your teacher has not received them.",
      empty: "You have not sent any questions yet. Press “Tell your teacher” on a question's page and it shows here.",
      question: (q: number) => `Question ${n(q)}`,
      kept: "Kept on this phone · not sent",
      languageTitle: "Language",
      languageRow: "Show in English",
      languageHint: "Results, comments and practice show in English. This phone remembers it.",
      signOut: "Sign out",
    };
  }
  return {
    title: "আমি",
    name: nusrat.nameBn,
    classLine: `রোল ${n(nusrat.roll)} · ${studentClass.bn}`,
    marksTitle: "এ বছরের পরীক্ষা",
    marksHint: `${subject.bn} · ${n(OUT_OF)} নম্বরের মধ্যে`,
    chartLabel: `এ বছরের পরীক্ষার নম্বর, ${n(OUT_OF)}-এর মধ্যে`,
    exam: (name: string) => examNamesBn[name] ?? name,
    trend: `${examNamesBn[latest.exam]}ে ${n(latest.score)}, ${examNamesBn[before.exam]}-এর চেয়ে ${n(latest.score - before.score)} বেশি`,
    practiceTitle: "অনুশীলন",
    topic: practiceSet.topic.bn,
    notStarted: `এখনো শুরু করোনি · ${n(practiceSet.questions)}টি প্রশ্ন, ${practiceSetSummary.minutesBn}`,
    start: "অনুশীলন শুরু করো",
    inProgress: (answered: number, total: number) => `${n(total)}টির মধ্যে ${n(answered)}টির উত্তর দিয়েছ, এখনো মেলানো হয়নি`,
    carryOn: "চালিয়ে যাও",
    scored: (right: number, total: number, percent: number) => `${n(total)}টির মধ্যে ${n(right)}টি ঠিক · ${n(percent)}%`,
    again: "আবার করো",
    againMore: " (অনুশীলন)",
    messagesTitle: "শিক্ষককে পাঠানো প্রশ্ন",
    messagesCount: (count: number) => `${n(count)}টি প্রশ্ন`,
    demoNote: "এই ডেমো কোনো বার্তা পাঠায় না। তোমার প্রশ্নগুলো শুধু এই ফোনে রাখা আছে, শিক্ষকের কাছে যায়নি।",
    empty: "এখনো কোনো প্রশ্ন পাঠাওনি। কোনো প্রশ্নের পাতায় ‘শিক্ষককে জানাও’ চাপলে এখানে দেখাবে।",
    question: (q: number) => `প্রশ্ন ${n(q)}`,
    kept: "এই ফোনে রাখা আছে · পাঠানো হয়নি",
    languageTitle: "ভাষা",
    languageRow: "ইংরেজিতে দেখো",
    languageHint: "ফলাফল, মন্তব্য আর অনুশীলন ইংরেজিতে দেখাবে। এই ফোন মনে রাখবে।",
    signOut: "সাইন আউট",
  };
}

type Copy = ReturnType<typeof copyFor>;

const CARD = "rounded-[16px] border border-line bg-surface";
const SECTION_HEAD = "flex items-end justify-between gap-3 pt-2";
const H2 = "text-[16px]/[22px] font-semibold text-ink";
/** The bars are drawn 140px tall at full marks. */
const BAR_SCALE = 140;

function MarksChart({ t, lang }: { t: Copy; lang: StudentLanguage }) {
  return (
    <div className={cn(CARD, "flex flex-col gap-3.5 px-4 pt-5 pb-4")}>
      <ol aria-label={t.chartLabel} className="flex">
        {nusratHistory.map((h, i) => {
          const last = i === nusratHistory.length - 1;
          return (
            <li key={h.exam} className="flex flex-1 flex-col items-center">
              <span className="sr-only">{`${t.exam(h.exam)}: ${digits(lang, h.score)}`}</span>
              <span aria-hidden="true" className="flex h-[168px] w-full flex-col items-center justify-end gap-1.5 border-b border-line">
                <span className={cn("text-ink", last ? "text-[15px]/[18px] font-bold" : "text-[13px]/[16px] font-semibold")}>
                  {digits(lang, h.score)}
                </span>
                <span
                  className={cn("w-9 rounded-t-[6px]", last ? "bg-sky" : "border border-b-0 border-sky bg-sky-soft")}
                  style={{ height: `${Math.round((h.score / h.outOf) * BAR_SCALE)}px` }}
                />
              </span>
              <span aria-hidden="true" className={cn("px-0.5 pt-2 text-center text-[12px]/[16px]", last ? "font-semibold text-ink" : "text-muted")}>
                {t.exam(h.exam)}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="flex items-center gap-1.5 text-[12px]/[17px] font-semibold text-ok-text">
        <TrendingUp aria-hidden="true" size={14} className="shrink-0 text-ok" />
        {t.trend}
      </p>
    </div>
  );
}

function PracticeCard({ t }: { t: Copy }) {
  const [practice] = useStore<PracticeState>(STORE_KEYS.practice, EMPTY_PRACTICE);
  const score = scorePractice(practice.answers);
  const [status, action, extra] = practice.submitted
    ? [t.scored(score.correct, score.total, score.percent), t.again, t.againMore]
    : score.answered > 0
      ? [t.inProgress(score.answered, score.total), t.carryOn, ""]
      : [t.notStarted, t.start, ""];
  return (
    <div className={cn(CARD, "flex items-center gap-3 p-4")}>
      <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-sky-soft text-ink">
        <BookOpenCheck size={20} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-px">
        <p className="text-[14px]/[20px] font-semibold text-ink">{t.topic}</p>
        <p className="text-[13px]/[18px] text-ink-2">{status}</p>
      </div>
      <Link
        href={studentRoutes.practice}
        className="inline-flex min-h-11 shrink-0 items-center gap-1 text-[13px]/[18px] font-semibold text-ink underline underline-offset-2"
      >
        {action}
        {extra && <span className="sr-only">{extra}</span>}
        <ChevronRight aria-hidden="true" size={14} />
      </Link>
    </div>
  );
}

function Messages({ t, lang }: { t: Copy; lang: StudentLanguage }) {
  const [messages] = useStore(STORE_KEYS.messages, NO_MESSAGES);
  const headingId = useId();
  const newestFirst = [...messages].sort((a, b) => b.sentAt.localeCompare(a.sentAt));
  return (
    <>
      <div className={SECTION_HEAD}>
        <h2 id={headingId} className={H2}>
          {t.messagesTitle}
        </h2>
        {messages.length > 0 && <p className="shrink-0 text-[12px]/[17px] text-muted">{t.messagesCount(messages.length)}</p>}
      </div>
      <p className="flex gap-2.5 rounded-[14px] bg-sunken p-3.5 text-[13px]/[20px] text-ink-2">
        <Smartphone aria-hidden="true" size={16} className="mt-0.5 shrink-0" />
        {t.demoNote}
      </p>
      {newestFirst.length > 0 ? (
        <ul aria-labelledby={headingId} className={cn(CARD, "divide-y divide-line overflow-hidden")}>
          {newestFirst.map((m) => (
            <li key={`${m.sentAt}-${m.question}`} className="flex flex-col gap-1.5 p-4">
              <div className="flex items-center justify-between gap-3">
                <Link
                  href={questionHref(m.question)}
                  className={cn(TAP_44, "rounded-full bg-sunken px-2.5 py-[3px] text-[12px]/[16px] font-semibold text-ink-2 hover:text-ink")}
                >
                  {t.question(m.question)}
                </Link>
                <time dateTime={m.sentAt} className="text-right text-[12px]/[17px] text-muted">
                  {formatSentAt(m.sentAt, lang)}
                </time>
              </div>
              <p className="text-[14px]/[21px] break-words text-ink">{m.text}</p>
              <p className="flex items-center gap-[5px] text-[12px]/[17px] font-medium text-muted">
                <Smartphone aria-hidden="true" size={13} />
                {t.kept}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className={cn(CARD, "p-4 text-[13px]/[20px] text-ink-2")}>{t.empty}</p>
      )}
    </>
  );
}

/** "16 Student Profile (Mobile)": Nusrat, her year, her practice, her questions, her language. */
export function ProfileScreen() {
  const [lang, setLang] = useStudentLanguage();
  const t = copyFor(lang);
  const hintId = useId();

  return (
    <div lang={lang} className="flex w-full flex-col bg-canvas font-ui text-ink">
      <StudentAppBar />

      <main id="main" className="flex flex-col gap-4 px-4 pt-1 pb-6">
        <h1 className="font-display text-[26px]/[34px] text-ink">{t.title}</h1>

        <div className={cn(CARD, "flex items-center gap-3.5 p-5")}>
          <span
            aria-hidden="true"
            lang="bn"
            className="grid size-14 shrink-0 place-items-center rounded-full bg-sky-soft text-[22px] font-semibold text-ink"
          >
            {nusrat.initialBn}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-[18px]/[24px] font-semibold text-ink">{t.name}</p>
            <p className="text-[13px]/[18px] text-ink-2">{t.classLine}</p>
            <p className="flex items-center gap-[5px] pt-0.5 text-[13px]/[18px] text-muted">
              <School aria-hidden="true" size={14} className="shrink-0" />
              <span lang="en">{school.name}</span>
            </p>
          </div>
        </div>

        <div className={SECTION_HEAD}>
          <h2 className={H2}>{t.marksTitle}</h2>
          <p className="text-right text-[12px]/[17px] text-muted">{t.marksHint}</p>
        </div>
        <MarksChart t={t} lang={lang} />

        <h2 className={cn(H2, "pt-2")}>{t.practiceTitle}</h2>
        <PracticeCard t={t} />

        <Messages t={t} lang={lang} />

        <h2 className={cn(H2, "pt-2")}>{t.languageTitle}</h2>
        <div className={cn(CARD, "flex items-center gap-3 p-4")}>
          <div className="flex min-w-0 flex-1 flex-col gap-px">
            <p className="text-[14px]/[20px] font-semibold text-ink">{t.languageRow}</p>
            <p id={hintId} className="text-[12px]/[17px] text-muted">
              {t.languageHint}
            </p>
          </div>
          <LanguageToggle lang={lang} onChange={setLang} describedBy={hintId} />
        </div>

        <Button href={studentRoutes.signIn} variant="secondary" size="lg" icon={LogOut} className="mt-1 w-full rounded-[12px]!">
          {t.signOut}
        </Button>
      </main>

      <TabBar lang={lang} current="me" />
    </div>
  );
}
