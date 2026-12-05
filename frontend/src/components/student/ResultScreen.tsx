"use client";

import Link from "next/link";
import { ArrowRight, BadgeCheck, ChevronRight, Languages, Send, TrendingUp } from "lucide-react";
import { useId, useState } from "react";
import { LogoMark } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { nusrat, nusratAnswers, q3, teacher, type Answer } from "@/data/demo";
import {
  answerNotesEn,
  gradeFor,
  practiceSet,
  previousExam,
  resultRelease,
  studentClass,
  subject,
  teacherBn,
  type StudentLanguage,
} from "@/data/student";
import { percent, sumBy } from "@/lib/marks";
import { cn } from "@/lib/cn";
import { digits, markText, TAP_44 } from "./format";
import { PracticeNote } from "./PracticeNote";
import { TabBar } from "./TabBar";

const total = sumBy(nusratAnswers, (a) => a.awarded);
const fullMarks = sumBy(nusratAnswers, (a) => a.max);
const share = percent(total, fullMarks);
const grade = gradeFor(share);
const gain = total - previousExam.total;

function copyFor(lang: StudentLanguage) {
  const n = (value: number) => digits(lang, value);
  if (lang === "en") {
    return {
      studentLine: `${nusrat.name} · Roll ${n(nusrat.roll)} · ${studentClass.en}`,
      title: "Annual exam result",
      subtitle: `${subject.en} · Results out ${n(resultRelease.day)} ${resultRelease.month.en}`,
      totalLabel: "Total marks",
      gradeLabel: "Grade",
      share: `You got ${n(share)}% of the marks`,
      trend: `${n(gain)} more than ${previousExam.name.en}`,
      approvalTitle: `${teacher.name} checked and approved every mark`,
      approvalSub: "Rubrix suggested the marks. Your teacher gave the final marks.",
      questionsTitle: "Marks by question",
      questionsHint: "Tap a question to see comments",
      question: "Question",
      practiceFrom: `Sent by Ms ${teacher.firstName}`,
      practiceTitle: `${practiceSet.topic.en}: ${n(practiceSet.questions)} practice questions`,
      practiceSub: `Made from the rubric points where you lost marks. Takes about ${n(practiceSet.minutes)} minutes.`,
      practiceStart: "Start practice",
    };
  }
  return {
    studentLine: `${nusrat.nameBn} · রোল ${n(nusrat.roll)} · ${studentClass.bn}`,
    title: "বার্ষিক পরীক্ষার ফল",
    subtitle: `${subject.bn} · ফল প্রকাশ ${n(resultRelease.day)} ${resultRelease.month.bn}`,
    totalLabel: "মোট নম্বর",
    gradeLabel: "গ্রেড",
    share: `${n(share)}% নম্বর পেয়েছ`,
    trend: `${previousExam.name.bn}-এর চেয়ে ${n(gain)} বেশি`,
    approvalTitle: `${teacher.nameBn} প্রতিটি নম্বর দেখে অনুমোদন দিয়েছেন`,
    approvalSub: "Rubrix নম্বরের প্রস্তাব দিয়েছিল, চূড়ান্ত নম্বর দিয়েছেন তোমার শিক্ষক।",
    questionsTitle: "প্রশ্নভিত্তিক নম্বর",
    questionsHint: "প্রশ্নে চাপ দিলে মন্তব্য দেখবে",
    question: "প্রশ্ন",
    practiceFrom: `${teacherBn.address} পাঠিয়েছেন`,
    practiceTitle: `${practiceSet.topic.bn}: ${n(practiceSet.questions)}টি অনুশীলনী প্রশ্ন`,
    practiceSub: `যে রুব্রিক পয়েন্টে নম্বর কাটা গেছে, সেগুলো থেকে বানানো। সময় লাগবে প্রায় ${n(practiceSet.minutes)} মিনিট।`,
    practiceStart: "অনুশীলন শুরু করো",
  };
}

/*
 * Number circles from the colorful palette. White digits sit on the darker
 * "-text" tones so the 13px numbers keep AA contrast. The row with a feedback
 * page (question 3) is highlighted with a white circle instead.
 */
const NUMBER_TONES: Record<number, string> = {
  1: "bg-sky-text text-white",
  2: "bg-teal-text text-white",
  4: "bg-sun text-ink",
  5: "bg-berry-text text-white",
  6: "bg-pen-text text-white",
};

/** Only question 3 has a feedback page in this demo. */
const FEEDBACK_HREF: Record<number, string> = { [q3.number]: "/student/questions/3/" };

const ROW = "flex items-center gap-3 px-4 py-3.5";

/** "07 Student Result (Mobile)". `embedded`: drawn inside a phone frame (no main, no headings, nothing sticky). */
export function ResultScreen({ embedded = false }: { embedded?: boolean }) {
  const [lang, setLang] = useState<StudentLanguage>("bn");
  const [practiceOpen, setPracticeOpen] = useState(false);
  const t = copyFor(lang);
  const n = (value: number) => digits(lang, value);
  const ids = { questions: useId(), practiceNote: useId() };

  const Top = embedded ? "div" : "header";
  const Body = embedded ? "div" : "main";
  const Title = embedded ? "p" : "h1";
  const Heading = embedded ? "p" : "h2";

  function row(answer: Answer) {
    const href = FEEDBACK_HREF[answer.number];
    const content = (
      <>
        <span
          aria-hidden="true"
          className={cn(
            "grid size-7 shrink-0 place-items-center rounded-full text-[13px] leading-none font-semibold",
            href ? "bg-surface text-ink-2" : NUMBER_TONES[answer.number],
          )}
        >
          {n(answer.number)}
        </span>
        <span className="sr-only">{`${t.question} ${n(answer.number)}: `}</span>
        <span className="flex min-w-0 flex-1 flex-col gap-px">
          <span className="text-[14px]/[20px] font-semibold text-ink">{lang === "bn" ? answer.titleBn : answer.title}</span>
          <span className="text-[12px]/[17px] text-muted">{lang === "bn" ? answer.noteBn : answerNotesEn[answer.number]}</span>
        </span>
        <span className="flex shrink-0 items-end gap-0.5">
          <span className="text-[17px]/[22px] font-bold text-ink">{markText(lang, answer.awarded)}</span>
          <span className="text-[12px]/[20px] text-muted">/{n(answer.max)}</span>
        </span>
        {href ? (
          <ChevronRight
            aria-hidden="true"
            size={16}
            className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5"
          />
        ) : (
          // Keeps the marks in one column with the linked row.
          <span aria-hidden="true" className="w-4 shrink-0" />
        )}
      </>
    );
    return (
      <li key={answer.number}>
        {href ? (
          <Link href={href} className={cn(ROW, "group bg-sunken transition-colors hover:bg-sky-soft")}>
            {content}
          </Link>
        ) : (
          <div className={ROW}>{content}</div>
        )}
      </li>
    );
  }

  return (
    <div lang={lang} className="flex w-full flex-col bg-canvas font-ui text-ink">
      <Top className={cn("flex items-center justify-between px-4 pb-2.5", embedded ? "pt-1.5" : "pt-3")}>
        <Link href="/" aria-label="Rubrix home" className="inline-flex items-center gap-2">
          <LogoMark size={28} className="rounded-[7px]" />
          <span className="font-display text-[20px] leading-none text-ink">Rubrix</span>
        </Link>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-pressed={lang === "en"}
            onClick={() => setLang(lang === "bn" ? "en" : "bn")}
            className={cn(
              TAP_44,
              "btn inline-flex h-8 items-center gap-1.5 rounded-2xl px-3 text-[12px] font-semibold ring-1 ring-inset",
              lang === "en" ? "bg-ink text-white ring-ink" : "bg-surface text-ink-2 ring-line-strong hover:ring-ink-2/50",
            )}
          >
            <Languages aria-hidden="true" size={14} />
            <span lang="en">English</span>
          </button>
          <span
            aria-hidden="true"
            lang="bn"
            className="grid size-8 place-items-center rounded-full bg-sunken text-[14px] font-semibold text-ink-2"
          >
            {nusrat.initialBn}
          </span>
        </div>
      </Top>

      <Body id={embedded ? undefined : "main"} className="flex flex-col gap-4 px-4 pt-1 pb-6">
        <div className="flex flex-col gap-1">
          <p className="text-[12px]/[17px] text-muted">{t.studentLine}</p>
          <Title className="font-display text-[26px]/[34px] text-ink">{t.title}</Title>
          <p className="text-[13px]/[18px] text-ink-2">{t.subtitle}</p>
        </div>

        <div className="flex flex-col gap-3.5 rounded-[16px] border border-sky bg-sky-soft p-5">
          <div className="flex items-end justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <p className="text-[13px]/[18px] font-semibold text-muted">{t.totalLabel}</p>
              <p className="flex items-end gap-1.5">
                <span className="text-[48px]/[53px] font-semibold text-ink">{n(total)}</span>
                <span className="text-[20px]/[32px] font-medium text-muted">/ {n(fullMarks)}</span>
              </p>
            </div>
            <div className="flex flex-col items-end gap-0.5">
              <p className="text-[13px]/[18px] font-semibold text-muted">{t.gradeLabel}</p>
              <p lang="en" className="text-[32px]/[38px] font-semibold text-ink">
                {grade}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div aria-hidden="true" className="h-2 rounded-[4px] bg-sunken">
              <div className="h-2 rounded-[4px] bg-ink" style={{ width: `${share}%` }} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px]/[17px] text-ink-2">{t.share}</p>
              {/* ok-text mixed with ink: AA on the sky card (ok-text alone is 4.3:1 here). */}
              <p className="flex items-center gap-1 text-right text-[12px]/[17px] font-semibold text-[color-mix(in_srgb,var(--ok-text)_85%,var(--ink))]">
                <TrendingUp aria-hidden="true" size={14} className="shrink-0 text-ok" />
                {t.trend}
              </p>
            </div>
          </div>

          <div className="flex gap-2.5 border-t border-line pt-3.5">
            <BadgeCheck aria-hidden="true" size={18} className="mt-px shrink-0 text-ok" />
            <div className="flex flex-1 flex-col gap-0.5">
              <p className="text-[13px]/[19px] font-semibold text-ink">{t.approvalTitle}</p>
              <p className="text-[12px]/[17px] text-muted">{t.approvalSub}</p>
            </div>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3 pt-2">
          <Heading id={ids.questions} className="text-[16px]/[22px] font-semibold text-ink">
            {t.questionsTitle}
          </Heading>
          <p className="text-right text-[12px]/[17px] text-muted">{t.questionsHint}</p>
        </div>
        <ol
          aria-labelledby={ids.questions}
          className="divide-y divide-line overflow-hidden rounded-[16px] border border-line bg-surface"
        >
          {nusratAnswers.map(row)}
        </ol>

        <div className="flex flex-col gap-2.5 rounded-[16px] bg-ballpoint p-5 text-white">
          <p className="flex items-center gap-1.5 text-[12px]/[17px] font-semibold text-sky-soft">
            <Send aria-hidden="true" size={13} />
            {t.practiceFrom}
          </p>
          <Heading className="text-[17px]/[24px] font-semibold">{t.practiceTitle}</Heading>
          <p className="text-[13px]/[20px] text-sky-soft">{t.practiceSub}</p>
          <Button
            variant="secondary"
            size="lg"
            icon={ArrowRight}
            iconAfter
            aria-expanded={practiceOpen}
            aria-controls={ids.practiceNote}
            onClick={() => setPracticeOpen(!practiceOpen)}
            className="w-full gap-2! rounded-[10px]! ring-0! min-h-11!"
          >
            {t.practiceStart}
          </Button>
          {practiceOpen && <PracticeNote id={ids.practiceNote} lang={lang} tone="onBlue" />}
        </div>
      </Body>

      <TabBar lang={lang} embedded={embedded} />
    </div>
  );
}
