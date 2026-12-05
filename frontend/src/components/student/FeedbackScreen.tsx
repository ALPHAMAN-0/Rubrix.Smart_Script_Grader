"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, CircleCheck, CircleMinus, CircleX, Lightbulb, type LucideIcon } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/Button";
import { teacher } from "@/data/demo";
import { examQuestion, examQuestions, type ExamQuestion, type RubricPoint } from "@/data/exam-content";
import { practiceSetSummary } from "@/data/practice";
import type { PageNumber } from "@/data/script-pages";
import {
  pointStatus,
  practiceSet,
  questionHref,
  studentReasonEn,
  studentRoutes,
  teacherBn,
  type PointStatus,
  type StudentLanguage,
} from "@/data/student";
import { cn } from "@/lib/cn";
import { AnswerPage } from "./AnswerPage";
import { AskTeacher } from "./AskTeacher";
import { digits, markText } from "./format";
import { useStudentLanguage } from "./useStudentLanguage";

function copyFor(lang: StudentLanguage) {
  const n = (value: number) => digits(lang, value);
  if (lang === "en") {
    return {
      back: "Back to the result",
      title: (q: number) => `Question ${n(q)}`,
      question: "Question",
      marks: (m: number) => `Marks ${n(m)}`,
      answer: "Your answer",
      pages: (pages: number[]) => `${pages.length > 1 ? "Pages" : "Page"} ${pages.map(n).join(" and ")} · tap to enlarge`,
      points: "Where you got marks and where you lost them",
      status: { full: "Full marks", part: "Part marks", none: "No marks" } as Record<PointStatus, string>,
      teacherName: teacher.name,
      teacherInitials: teacher.initials,
      comment: "Your teacher's comment",
      remember: "Remember next time",
      practice: `Practise ${n(practiceSet.questions)} questions on this topic`,
      others: "Other questions",
      previous: "Previous question",
      next: "Next question",
    };
  }
  return {
    back: "ফলাফলে ফিরে যাও",
    title: (q: number) => `প্রশ্ন ${n(q)}`,
    question: "প্রশ্ন",
    marks: (m: number) => `মান ${n(m)}`,
    answer: "তোমার উত্তর",
    pages: (pages: number[]) => `পৃষ্ঠা ${pages.map(n).join(" ও ")} · চাপ দিলে বড় হবে`,
    points: "কোথায় নম্বর পেয়েছ, কোথায় কাটা গেছে",
    status: { full: "পূর্ণ নম্বর", part: "আংশিক নম্বর", none: "নম্বর পাওনি" } as Record<PointStatus, string>,
    teacherName: teacher.nameBn,
    teacherInitials: teacherBn.initials,
    comment: "তোমার শিক্ষকের মন্তব্য",
    remember: "পরের বার মনে রাখো",
    practice: `এই বিষয়ে ${n(practiceSet.questions)}টি প্রশ্ন অনুশীলন করো`,
    others: "অন্য প্রশ্ন",
    previous: "আগের প্রশ্ন",
    next: "পরের প্রশ্ন",
  };
}

const CARD = "rounded-[14px] border border-line bg-surface";

/** Status is an icon plus words, never colour alone; the words use the AA "-text" tones. */
const STATUS_LOOK: Record<PointStatus, { icon: LucideIcon; text: string; iconTone: string }> = {
  full: { icon: CircleCheck, text: "text-ok-text", iconTone: "text-ok" },
  part: { icon: CircleMinus, text: "text-warn-text", iconTone: "text-warn" },
  none: { icon: CircleX, text: "text-warn-text", iconTone: "text-warn" },
};

function PointRow({ point, lang, label }: { point: RubricPoint; lang: StudentLanguage; label: string }) {
  const status = pointStatus(point);
  const look = STATUS_LOOK[status];
  return (
    <li className="flex gap-3 p-4">
      <span
        aria-hidden="true"
        className="grid size-[22px] shrink-0 place-items-center rounded-full border-[1.5px] border-pen text-[11px] leading-none font-bold text-pen-text"
      >
        {digits(lang, point.id)}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex justify-between gap-2">
          <p className="flex-1 text-[14px]/[20px] font-semibold text-ink">{lang === "bn" ? point.titleBn : point.title}</p>
          <p className="flex shrink-0 items-end gap-0.5 self-start">
            <span className="text-[16px]/[21px] font-bold text-ink">{markText(lang, point.awarded)}</span>
            <span className="text-[12px]/[19px] text-muted">/{digits(lang, point.max)}</span>
          </p>
        </div>
        <p className="text-[13px]/[20px] text-ink-2">{lang === "bn" ? point.reasonBn : studentReasonEn(point)}</p>
        <p className={cn("flex items-center gap-[5px] pt-0.5 text-[12px]/[17px] font-semibold", look.text)}>
          <look.icon aria-hidden="true" size={14} className={look.iconTone} />
          {label}
        </p>
      </div>
    </li>
  );
}

function NeighbourLink({ q, lang, direction, label }: { q: ExamQuestion; lang: StudentLanguage; direction: "previous" | "next"; label: string }) {
  const next = direction === "next";
  const Icon = next ? ChevronRight : ChevronLeft;
  const title = `${lang === "bn" ? "প্রশ্ন" : "Question"} ${digits(lang, q.number)} · ${lang === "bn" ? q.titleBn : q.title}`;
  return (
    <Link
      href={questionHref(q.number)}
      className={cn(CARD, "lift flex min-w-0 flex-1 flex-col gap-0.5 px-3.5 py-3", next ? "items-end text-right" : "items-start")}
    >
      <span className={cn("flex items-center gap-1 text-[12px]/[17px] font-medium text-muted", next && "flex-row-reverse")}>
        <Icon aria-hidden="true" size={14} />
        {label}
      </span>
      <span className="text-[14px]/[20px] font-semibold text-ink">{title}</span>
    </Link>
  );
}

interface FeedbackScreenProps {
  /** The exam question, 1 to 6. Question 3 is the one drawn in the design. */
  question?: number;
  /** Drawn inside a phone frame: no main, no headings, nothing sticky. */
  embedded?: boolean;
}

/** "08 Student Feedback (Mobile)": one question's marks, point by point, with the teacher's comment. */
export function FeedbackScreen({ question = 3, embedded = false }: FeedbackScreenProps) {
  const [lang] = useStudentLanguage(embedded);
  const t = copyFor(lang);
  const q = examQuestion(question);
  const index = examQuestions.indexOf(q);
  const previous = examQuestions[index - 1];
  const next = examQuestions[index + 1];
  const pointsId = useId();

  const Body = embedded ? "div" : "main";
  const Title = embedded ? "p" : "h1";
  const Heading = embedded ? "p" : "h2";
  const Nav = embedded ? "div" : "nav";

  return (
    <div lang={lang} className="flex w-full flex-col bg-canvas font-ui text-ink">
      <Body id={embedded ? undefined : "main"} className="flex flex-col">
        <div className={cn("flex items-center gap-2 pr-4 pb-3 pl-2.5", embedded ? "pt-1.5" : "pt-3")}>
          <Link
            href={studentRoutes.result}
            aria-label={t.back}
            className="grid size-11 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-sunken"
          >
            <ChevronLeft aria-hidden="true" size={22} />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col">
            <Title className="text-[17px]/[23px] font-semibold text-ink">{t.title(q.number)}</Title>
            <p className="truncate text-[12px]/[17px] text-muted">{lang === "bn" ? q.titleBn : q.title}</p>
          </div>
          <p className="flex shrink-0 items-end gap-[3px] rounded-[18px] bg-surface px-3 py-1.5 ring-1 ring-line-strong ring-inset">
            <span className="text-[17px]/[22px] font-bold text-ink">{markText(lang, q.awarded)}</span>
            <span className="text-[13px]/[21px] text-muted">{`/ ${digits(lang, q.marks)}`}</span>
          </p>
        </div>

        <div className="flex flex-col gap-4 px-4 pb-6">
          <div className={cn(CARD, "flex flex-col gap-1.5 p-4")}>
            <div className="flex justify-between text-[12px]/[17px] font-semibold text-muted">
              <p>{t.question}</p>
              <p>{t.marks(q.marks)}</p>
            </div>
            <p className="text-[15px]/[23px] font-medium text-ink">{lang === "bn" ? q.questionBn : q.questionEn}</p>
          </div>

          <div className="flex items-end justify-between gap-3 pt-1">
            <Heading className="text-[16px]/[22px] font-semibold text-ink">{t.answer}</Heading>
            <p className="text-right text-[12px]/[17px] text-muted">{t.pages(q.pages)}</p>
          </div>
          {q.pages.map((page) => (
            <AnswerPage key={page} question={q.number} page={page as PageNumber} lang={lang} />
          ))}

          <Heading id={pointsId} className="pt-1 text-[16px]/[22px] font-semibold text-ink">
            {t.points}
          </Heading>
          <ol aria-labelledby={pointsId} className={cn(CARD, "divide-y divide-line")}>
            {q.rubric.map((point) => (
              <PointRow key={point.id} point={point} lang={lang} label={t.status[pointStatus(point)]} />
            ))}
          </ol>

          <div className={cn(CARD, "flex flex-col gap-3 p-4")}>
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-full bg-sunken text-[13px] font-semibold text-ink-2"
              >
                {t.teacherInitials}
              </span>
              <div className="flex flex-col">
                <p className="text-[13px]/[18px] font-semibold text-ink">{t.teacherName}</p>
                <p className="text-[12px]/[17px] text-muted">{t.comment}</p>
              </div>
            </div>
            <blockquote className="text-[15px]/[25px] text-ink">{lang === "bn" ? q.feedbackBn : q.feedbackEn}</blockquote>
          </div>

          <div className="flex gap-2.5 rounded-[14px] bg-sunken p-3.5">
            <Lightbulb aria-hidden="true" size={18} className="mt-px shrink-0 text-ink-2" />
            <div className="flex flex-1 flex-col gap-0.5">
              <p className="text-[13px]/[18px] font-semibold text-ink">{t.remember}</p>
              <p className="text-[13px]/[20px] text-ink-2">{lang === "bn" ? q.rememberBn : q.rememberEn}</p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 pt-1">
            {/* The teacher's practice set works on one topic: offer it where it helps. */}
            {q.topicId === practiceSetSummary.topicId && (
              <Button href={studentRoutes.practice} size="lg" className="w-full rounded-[12px]!">
                {t.practice}
              </Button>
            )}
            <AskTeacher question={q.number} lang={lang} />
          </div>

          <Nav aria-label={embedded ? undefined : t.others} className="flex gap-2.5 pt-1">
            {previous ? <NeighbourLink q={previous} lang={lang} direction="previous" label={t.previous} /> : <span className="flex-1" />}
            {next ? <NeighbourLink q={next} lang={lang} direction="next" label={t.next} /> : <span className="flex-1" />}
          </Nav>
        </div>
      </Body>
    </div>
  );
}
