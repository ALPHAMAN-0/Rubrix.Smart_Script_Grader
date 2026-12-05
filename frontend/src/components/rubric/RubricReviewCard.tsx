"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { MarkStepper } from "@/components/ui/MarkStepper";
import { q3, q3Rubric, type RubricPoint } from "@/data/demo";
import { formatMark, sumBy } from "@/lib/marks";
import { cn } from "@/lib/cn";

interface RubricReviewCardProps {
  /** Controlled marks. Leave out to let the card keep its own. */
  points?: RubricPoint[];
  onPointsChange?: (points: RubricPoint[]) => void;
  /** Where "Model answer" leads. */
  modelAnswerHref?: string;
  className?: string;
}

/** Question 3 with its rubric, point by point: each mark shows its reason and the student's words. */
export function RubricReviewCard({ points: controlled, onPointsChange, modelAnswerHref = "/teacher/exams/new/", className }: RubricReviewCardProps) {
  const [own, setOwn] = useState<RubricPoint[]>(q3Rubric);
  const points = controlled ?? own;
  const total = sumBy(points, (p) => p.awarded);
  const max = sumBy(points, (p) => p.max);

  const setMark = (id: number, awarded: number) => {
    const next = points.map((p) => (p.id === id ? { ...p, awarded } : p));
    if (!controlled) setOwn(next);
    onPointsChange?.(next);
  };

  return (
    <section aria-label={`Question ${q3.number} marking`} className={cn("flex flex-col bg-surface", className)}>
      <header className="flex flex-col gap-1.5 border-b border-line px-6 py-[18px]">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs leading-4 font-semibold text-muted">
            Question {q3.number} · {q3.topic}
          </p>
          <p aria-label="Question total" className="flex items-end gap-1">
            <span className="font-display text-[34px] leading-[34px] text-pen tabular-nums">{formatMark(total)}</span>
            <span className="text-base leading-[22px] text-muted">/ {formatMark(max)}</span>
          </p>
        </div>
        <p lang="bn" className="text-base leading-6 font-semibold text-ink">
          {q3.questionBn}
        </p>
        <p className="text-[13px] leading-[18px] text-muted">{q3.questionEn}</p>
      </header>

      <div className="flex flex-col gap-[18px] px-6 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[13px] leading-[17px] font-semibold text-ink">Your rubric, point by point</h3>
          <Link href={modelAnswerHref} className="link-draw inline-flex items-center gap-1 text-xs leading-4 font-semibold text-ink-2">
            Model answer
            <ArrowUpRight aria-hidden="true" size={13} />
          </Link>
        </div>

        <ol className="border-t border-line">
          {points.map((point) => (
            <li key={point.id} className="flex gap-3 border-b border-line py-3.5">
              <span
                aria-hidden="true"
                className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-pen text-[11px] leading-[11px] font-bold text-white"
              >
                {point.id}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="text-sm leading-5 font-semibold text-ink">{point.title}</p>
                <p className="text-[13px] leading-[19px] text-ink-2">{point.reason}</p>
                <p lang="bn" className="mt-0.5 border-l-2 border-line-strong pl-2 text-[13px] leading-[19px] text-muted">
                  “{point.quote}”
                </p>
              </div>
              <MarkStepper label={point.title} value={point.awarded} max={point.max} onChange={(v) => setMark(point.id, v)} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
