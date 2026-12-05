"use client";

import { useState } from "react";
import { CircleCheck, ClipboardCheck, FilePenLine, Loader, type LucideIcon } from "lucide-react";
import { teacherExams, type ExamStage } from "@/data/demo";
import { EXAM_FILTERS, examsWith, filterExams, type ExamFilter } from "@/data/dashboard";
import { cn } from "@/lib/cn";
import { ToneBadge, type Tone } from "./ToneBadge";
import { useDashboardCounts } from "./useDashboard";

const STAGE_BADGE: Record<ExamStage, { tone: Tone; icon: LucideIcon }> = {
  review: { tone: "warn", icon: ClipboardCheck },
  reading: { tone: "neutral", icon: Loader },
  released: { tone: "ok", icon: CircleCheck },
  draft: { tone: "neutral", icon: FilePenLine },
};

/*
 * A table while the card is wide (42rem and up); on narrow cards each exam
 * becomes a stacked row and the column headers stay for screen readers only.
 */
const ROW = "flex flex-wrap items-center gap-x-4 gap-y-2 px-5 @2xl:grid @2xl:grid-cols-[minmax(190px,1fr)_96px_minmax(150px,190px)_minmax(90px,110px)_84px] @2xl:gap-0";
const HEAD = "text-xs leading-4 font-semibold text-muted";

export function ExamsCard() {
  const [filter, setFilter] = useState<ExamFilter>("all");
  const counts = useDashboardCounts();
  const exams = filterExams(examsWith(teacherExams, counts), filter);

  return (
    <section aria-labelledby="exams-title" className="@container overflow-hidden rounded-[12px] border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-[18px]">
        <h2 id="exams-title" className="text-base leading-[21px] font-semibold text-ink">
          Your exams
        </h2>
        <div role="group" aria-label="Show exams" className="flex gap-1">
          {EXAM_FILTERS.map((option) => {
            const active = option.value === filter;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(option.value)}
                className={cn(
                  "rounded-sm px-2.5 py-1 text-xs leading-[17px] font-semibold whitespace-nowrap transition-colors max-md:min-h-11 max-md:px-3",
                  active ? "bg-sunken text-ink" : "text-muted hover:bg-canvas hover:text-ink",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div role="table" aria-labelledby="exams-title">
        <div role="rowgroup" className="@max-2xl:sr-only">
          <div role="row" className={cn(ROW, "h-[35px] border-y border-line bg-canvas")}>
            <span role="columnheader" className={HEAD}>
              Exam
            </span>
            <span role="columnheader" className={HEAD}>
              Scripts
            </span>
            <span role="columnheader" className={HEAD}>
              Stage
            </span>
            <span role="columnheader" className={cn(HEAD, "text-right")}>
              Class average
            </span>
            <span role="columnheader" className={cn(HEAD, "text-right")}>
              Updated
            </span>
          </div>
        </div>
        <div role="rowgroup" className="border-t border-line @2xl:border-t-0">
          {exams.map((exam) => {
            const badge = STAGE_BADGE[exam.stage];
            return (
              <div
                key={`${exam.name} ${exam.meta}`}
                role="row"
                className={cn(ROW, "border-b border-line py-3 last:border-b-0 @2xl:min-h-[61.5px] @2xl:py-2")}
              >
                <div role="cell" className="flex w-full min-w-0 flex-col gap-px @2xl:w-auto @2xl:pr-3">
                  <span className="text-sm leading-[19px] font-semibold text-ink">{exam.name}</span>
                  <span className="text-xs leading-4 text-muted">{exam.meta}</span>
                </div>
                <div role="cell" className="font-mono text-[13px] text-ink-2 @max-2xl:order-2">
                  {exam.uploaded} / {exam.total}
                  <span aria-hidden="true" className="font-ui text-muted @2xl:hidden">
                    {" "}
                    scripts
                  </span>
                </div>
                <div role="cell" className="@max-2xl:order-1">
                  <ToneBadge tone={badge.tone} icon={badge.icon}>
                    {exam.stageLabel}
                  </ToneBadge>
                </div>
                <div
                  role="cell"
                  className={cn(
                    "text-sm leading-[18px] font-semibold @max-2xl:order-3 @2xl:text-right",
                    exam.average === null ? "text-muted @max-2xl:hidden" : "text-ink",
                  )}
                >
                  {exam.average === null ? "—" : `${exam.average}%`}
                  <span aria-hidden="true" className="font-normal text-muted @2xl:hidden">
                    {" "}
                    average
                  </span>
                </div>
                <div role="cell" className="text-[13px] leading-[17px] text-muted @max-2xl:order-4 @2xl:text-right">
                  <span aria-hidden="true" className="@2xl:hidden">
                    Updated{" "}
                  </span>
                  {exam.updated}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
