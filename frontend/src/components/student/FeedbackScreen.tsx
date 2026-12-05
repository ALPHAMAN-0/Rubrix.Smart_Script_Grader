"use client";

import Link from "next/link";
import { ChevronLeft, CircleCheck, CircleMinus, Lightbulb } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { nusratAnswers, q3, q3Rubric, teacher, type RubricPoint } from "@/data/demo";
import { practiceSet, q3AnswerPage, teacherBn } from "@/data/student";
import { formatBanglaMark, sumBy, toBanglaDigits } from "@/lib/marks";
import { cn } from "@/lib/cn";
import { AnswerPage } from "./AnswerPage";
import { AskTeacher } from "./AskTeacher";
import { PracticeNote } from "./PracticeNote";

const bn = toBanglaDigits;
const answer = nusratAnswers.find((a) => a.number === q3.number)!;
const awarded = sumBy(q3Rubric, (p) => p.awarded);
const fullMarks = sumBy(q3Rubric, (p) => p.max);

const CARD = "rounded-[14px] border border-line bg-surface";

function PointRow({ point }: { point: RubricPoint }) {
  const full = point.awarded >= point.max;
  const StatusIcon = full ? CircleCheck : CircleMinus;
  return (
    <li className="flex gap-3 p-4">
      <span
        aria-hidden="true"
        className="grid size-[22px] shrink-0 place-items-center rounded-full border-[1.5px] border-pen text-[11px] leading-none font-bold text-pen-text"
      >
        {bn(point.id)}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex justify-between gap-2">
          <p className="flex-1 text-[14px]/[20px] font-semibold text-ink">{point.titleBn}</p>
          <p className="flex shrink-0 items-end gap-0.5">
            <span className="text-[16px]/[21px] font-bold text-ink">{formatBanglaMark(point.awarded)}</span>
            <span className="text-[12px]/[19px] text-muted">/{bn(point.max)}</span>
          </p>
        </div>
        <p className="text-[13px]/[20px] text-ink-2">{point.reasonBn}</p>
        <p
          className={cn(
            "flex items-center gap-[5px] pt-0.5 text-[12px]/[17px] font-semibold",
            full ? "text-ok-text" : "text-warn-text",
          )}
        >
          <StatusIcon aria-hidden="true" size={14} className={full ? "text-ok" : "text-warn"} />
          {full ? "পূর্ণ নম্বর" : "আংশিক নম্বর"}
        </p>
      </div>
    </li>
  );
}

/** "08 Student Feedback (Mobile)". `embedded`: drawn inside a phone frame (no main, no headings, nothing sticky). */
export function FeedbackScreen({ embedded = false }: { embedded?: boolean }) {
  const [practiceOpen, setPracticeOpen] = useState(false);
  const ids = { points: useId(), practiceNote: useId() };

  const Body = embedded ? "div" : "main";
  const Title = embedded ? "p" : "h1";
  const Heading = embedded ? "p" : "h2";

  return (
    <div lang="bn" className="flex w-full flex-col bg-canvas font-ui text-ink">
      <Body id={embedded ? undefined : "main"} className="flex flex-col">
        <div className={cn("flex items-center gap-2 pr-4 pb-3 pl-2.5", embedded ? "pt-1.5" : "pt-3")}>
          <Link
            href="/student/"
            aria-label="ফলাফলে ফিরে যাও"
            className="grid size-11 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-sunken"
          >
            <ChevronLeft aria-hidden="true" size={22} />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col">
            <Title className="text-[17px]/[23px] font-semibold text-ink">{`প্রশ্ন ${bn(q3.number)}`}</Title>
            <p className="truncate text-[12px]/[17px] text-muted">{answer.titleBn}</p>
          </div>
          <p className="flex shrink-0 items-end gap-[3px] rounded-[18px] bg-surface px-3 py-1.5 ring-1 ring-line-strong ring-inset">
            <span className="text-[17px]/[22px] font-bold text-ink">{formatBanglaMark(awarded)}</span>
            <span className="text-[13px]/[21px] text-muted">{`/ ${bn(fullMarks)}`}</span>
          </p>
        </div>

        <div className="flex flex-col gap-4 px-4 pb-6">
          <div className={cn(CARD, "flex flex-col gap-1.5 p-4")}>
            <div className="flex justify-between text-[12px]/[17px] font-semibold text-muted">
              <p>প্রশ্ন</p>
              <p>{`মান ${bn(fullMarks)}`}</p>
            </div>
            <p className="text-[15px]/[23px] font-medium text-ink">{q3.questionBn}</p>
          </div>

          <div className="flex items-end justify-between gap-3 pt-1">
            <Heading className="text-[16px]/[22px] font-semibold text-ink">তোমার উত্তর</Heading>
            <p className="text-right text-[12px]/[17px] text-muted">{`পৃষ্ঠা ${bn(q3AnswerPage)} · চাপ দিলে বড় হবে`}</p>
          </div>
          <AnswerPage />

          <Heading id={ids.points} className="pt-1 text-[16px]/[22px] font-semibold text-ink">
            কোথায় নম্বর পেয়েছ, কোথায় কাটা গেছে
          </Heading>
          <ol aria-labelledby={ids.points} className={cn(CARD, "divide-y divide-line")}>
            {q3Rubric.map((point) => (
              <PointRow key={point.id} point={point} />
            ))}
          </ol>

          <div className={cn(CARD, "flex flex-col gap-3 p-4")}>
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-full bg-sunken text-[13px] font-semibold text-ink-2"
              >
                {teacherBn.initials}
              </span>
              <div className="flex flex-col">
                <p className="text-[13px]/[18px] font-semibold text-ink">{teacher.nameBn}</p>
                <p className="text-[12px]/[17px] text-muted">তোমার শিক্ষকের মন্তব্য</p>
              </div>
            </div>
            <blockquote className="text-[15px]/[25px] text-ink">{q3.feedbackBn}</blockquote>
          </div>

          <div className="flex gap-2.5 rounded-[14px] bg-sunken p-3.5">
            <Lightbulb aria-hidden="true" size={18} className="mt-px shrink-0 text-ink-2" />
            <div className="flex flex-1 flex-col gap-0.5">
              <p className="text-[13px]/[18px] font-semibold text-ink">পরের বার মনে রাখো</p>
              <p className="text-[13px]/[20px] text-ink-2">{q3.rememberBn}</p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 pt-1">
            <Button
              size="lg"
              aria-expanded={practiceOpen}
              aria-controls={ids.practiceNote}
              onClick={() => setPracticeOpen(!practiceOpen)}
              className="w-full rounded-[12px]!"
            >
              {`এই বিষয়ে ${bn(practiceSet.questions)}টি প্রশ্ন অনুশীলন করো`}
            </Button>
            {practiceOpen && <PracticeNote id={ids.practiceNote} />}
            <AskTeacher />
          </div>
        </div>
      </Body>
    </div>
  );
}
