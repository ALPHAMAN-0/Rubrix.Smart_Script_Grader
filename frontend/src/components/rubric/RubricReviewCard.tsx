"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { MarkStepper, type MarkStepperLabels } from "@/components/ui/MarkStepper";
import type { RubricPoint } from "@/data/demo";
import { examQuestion } from "@/data/exam-content";
import { formatMark, sumBy, toBanglaDigits } from "@/lib/marks";
import { cn } from "@/lib/cn";

type CardLang = "en" | "bn";

const bnMark = (value: number) => toBanglaDigits(formatMark(value));

/** The card's words in each language. The teacher app is English; the Bangla landing page shows it in Bangla. */
const COPY: Record<
  CardLang,
  {
    region: (n: number) => string;
    meta: (n: number, topic: string) => string;
    total: string;
    rubric: string;
    modelAnswer: string;
    mark: (value: number) => string;
    stepper?: Partial<MarkStepperLabels>;
  }
> = {
  en: {
    region: (n) => `Question ${n} marking`,
    meta: (n, topic) => `Question ${n} · ${topic}`,
    total: "Question total",
    rubric: "Your rubric, point by point",
    modelAnswer: "Model answer",
    mark: formatMark,
  },
  bn: {
    region: (n) => `প্রশ্ন ${toBanglaDigits(n)}-এর নম্বর`,
    meta: (n, topic) => `প্রশ্ন ${toBanglaDigits(n)} · ${topic}`,
    total: "প্রশ্নের মোট নম্বর",
    rubric: "আপনার রুব্রিক, প্রতিটি পয়েন্ট ধরে",
    modelAnswer: "মডেল উত্তর",
    mark: bnMark,
    stepper: {
      group: (label) => `${label}-এর নম্বর`,
      decrease: (label, half) => `${label}: ${half ? "আধা" : "এক"} নম্বর কমান`,
      increase: (label, half) => `${label}: ${half ? "আধা" : "এক"} নম্বর বাড়ান`,
      max: (max) => `পূর্ণমান ${bnMark(max)}`,
      value: bnMark,
    },
  },
};

interface RubricReviewCardProps {
  /** Which question of the paper (1 to 6). Defaults to question 3, the landing page's card. */
  question?: number;
  /** Controlled marks. Leave out to let the card keep its own. */
  points?: RubricPoint[];
  onPointsChange?: (points: RubricPoint[]) => void;
  /** Where "Model answer" leads. */
  modelAnswerHref?: string;
  /** The card's own words and numerals. Point quotes stay as the student wrote them. */
  lang?: CardLang;
  className?: string;
}

/** One question with its rubric, point by point: each mark shows its reason and the student's words. */
export function RubricReviewCard({
  question = 3,
  points: controlled,
  onPointsChange,
  modelAnswerHref = "/teacher/exams/new/",
  lang = "en",
  className,
}: RubricReviewCardProps) {
  const q = examQuestion(question);
  const t = COPY[lang];
  const bangla = lang === "bn";
  // Uncontrolled: the teacher's marks for every question the card has shown.
  const [own, setOwn] = useState<Record<number, RubricPoint[]>>({});
  const points = controlled ?? own[question] ?? q.rubric;
  const total = sumBy(points, (p) => p.awarded);
  const max = sumBy(points, (p) => p.max);

  const setMark = (id: number, awarded: number) => {
    const next = points.map((p) => (p.id === id ? { ...p, awarded } : p));
    if (!controlled) setOwn((all) => ({ ...all, [question]: next }));
    onPointsChange?.(next);
  };

  return (
    <section aria-label={t.region(q.number)} lang={bangla ? "bn" : undefined} className={cn("flex flex-col bg-surface", className)}>
      <header className="flex flex-col gap-1.5 border-b border-line px-6 py-[18px]">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs leading-4 font-semibold text-muted">{t.meta(q.number, bangla ? q.topicBn : q.topic)}</p>
          <p aria-label={t.total} className="flex shrink-0 items-end gap-1">
            <span className="font-display text-[34px] leading-[34px] text-pen tabular-nums">{t.mark(total)}</span>
            <span className="text-base leading-[22px] text-muted">/ {t.mark(max)}</span>
          </p>
        </div>
        <p lang="bn" className="text-base leading-6 font-semibold text-ink">
          {q.questionBn}
        </p>
        {!bangla && <p className="text-[13px] leading-[18px] text-muted">{q.questionEn}</p>}
      </header>

      <div className="flex flex-col gap-[18px] px-6 pt-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-[13px] leading-[17px] font-semibold text-ink">{t.rubric}</h3>
          <Link
            href={modelAnswerHref}
            className="link-draw inline-flex shrink-0 items-center gap-1 text-xs leading-4 font-semibold text-ink-2"
          >
            {t.modelAnswer}
            <ArrowUpRight aria-hidden="true" size={13} />
          </Link>
        </div>

        <ol className="border-t border-line">
          {points.map((point) => {
            const title = bangla ? point.titleBn : point.title;
            return (
              <li key={point.id} className="flex gap-3 border-b border-line py-3.5">
                <span
                  aria-hidden="true"
                  className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-pen text-[11px] leading-[11px] font-bold text-white"
                >
                  {bangla ? toBanglaDigits(point.id) : point.id}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="text-sm leading-5 font-semibold text-ink">{title}</p>
                  <p className="text-[13px] leading-[19px] text-ink-2">{bangla ? point.reasonBn : point.reason}</p>
                  <p lang="bn" className="mt-0.5 border-l-2 border-line-strong pl-2 text-[13px] leading-[19px] text-muted">
                    “{point.quote}”
                  </p>
                </div>
                <MarkStepper
                  label={title}
                  value={point.awarded}
                  max={point.max}
                  onChange={(v) => setMark(point.id, v)}
                  labels={t.stepper}
                />
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
