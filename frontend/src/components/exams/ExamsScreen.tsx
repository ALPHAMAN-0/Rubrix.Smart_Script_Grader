"use client";

import { useState } from "react";
import {
  ChartColumn,
  CircleCheck,
  ClipboardCheck,
  FilePenLine,
  ListChecks,
  Loader,
  Plus,
  Search,
  Upload,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { teacherExams, type ExamStage } from "@/data/demo";
import { dashboardCounts, examsWith } from "@/data/dashboard";
import {
  EXAM_LIST_FILTERS,
  countExams,
  examAction,
  examsSummary,
  filterExamList,
  rubricSummary,
  type ExamActionIcon,
  type ExamListFilter,
} from "@/data/exams";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";

const STAGE_BADGE: Record<ExamStage, { tone: string; icon: LucideIcon }> = {
  review: { tone: "bg-warn-soft text-warn-text", icon: ClipboardCheck },
  reading: { tone: "bg-sunken text-ink-2", icon: Loader },
  released: { tone: "bg-ok-soft text-ok-text", icon: CircleCheck },
  draft: { tone: "bg-sunken text-ink-2", icon: FilePenLine },
};

const ACTION_ICON: Record<ExamActionIcon, LucideIcon> = {
  review: ClipboardCheck,
  upload: Upload,
  results: ChartColumn,
  rubric: FilePenLine,
};

/*
 * A table while the card is wide (60rem and up); on narrower cards each exam becomes a
 * stacked row and the column headers stay for screen readers only (as on the dashboard).
 */
const ROW = cn(
  "flex flex-wrap items-center gap-x-4 gap-y-2 px-5",
  "@min-[60rem]:grid @min-[60rem]:gap-0 @min-[60rem]:grid-cols-[minmax(170px,1fr)_160px_76px_168px_96px_76px_168px]",
  "@min-[70rem]:grid-cols-[minmax(0,1fr)_180px_90px_180px_100px_84px_176px]",
);
const HEAD = "text-xs leading-4 font-semibold text-muted";

/** 11 Exams & Rubrics: every exam with its rubric, stage and the next step. */
export function ExamsScreen() {
  const [filter, setFilter] = useState<ExamListFilter>("all");
  const [query, setQuery] = useState("");
  const [review] = useStore<unknown>(STORE_KEYS.review, null);
  const [release] = useStore<unknown>(STORE_KEYS.release, null);

  // "In review · 16 left" follows the approvals the teacher made on the review screen.
  const exams = examsWith(teacherExams, dashboardCounts(review, release));
  const shown = filterExamList(exams, filter, query);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex flex-col gap-0.5">
          <p className="text-[13px] leading-[18px] text-muted">{examsSummary(exams)}</p>
          <h1 className="font-display text-[28px] leading-[34px] text-ink md:text-[30px] md:leading-9">Exams &amp; rubrics</h1>
        </div>
        <Button icon={Plus} href="/teacher/exams/new/">
          New exam
        </Button>
      </header>

      <section aria-labelledby="exam-list-title" className="@container overflow-hidden rounded-[12px] border border-line bg-surface">
        <h2 id="exam-list-title" className="sr-only">
          Your exams
        </h2>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div role="group" aria-label="Show exams" className="flex flex-wrap gap-1">
            {EXAM_LIST_FILTERS.map((option) => {
              const active = option.value === filter;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(option.value)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-[5px] text-[13px] leading-[18px] font-semibold whitespace-nowrap transition-colors max-md:min-h-11",
                    active ? "bg-sunken text-ink" : "text-muted hover:bg-canvas hover:text-ink",
                  )}
                >
                  {option.label}{" "}
                  <span className={cn("font-mono text-xs font-normal", active ? "text-ink-2" : "text-muted")}>
                    {countExams(exams, option.value)}
                  </span>
                </button>
              );
            })}
          </div>
          <label className="flex h-[34px] w-full items-center gap-2 rounded-[8px] px-2.5 ring-1 ring-line-strong ring-inset has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky max-md:h-11 sm:w-[280px]">
            <Search aria-hidden="true" size={14} strokeWidth={2} className="shrink-0 text-muted" />
            <span className="sr-only">Find an exam, class or subject</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find an exam, class or subject"
              className="min-w-0 flex-1 bg-transparent text-[13px] leading-[17px] text-ink placeholder:text-muted focus-visible:outline-none"
            />
          </label>
        </div>

        <div role="table" aria-labelledby="exam-list-title">
          <div role="rowgroup" className="@max-[60rem]:sr-only">
            <div role="row" className={cn(ROW, "h-9 border-y border-line bg-canvas")}>
              <span role="columnheader" className={HEAD}>
                Exam
              </span>
              <span role="columnheader" className={HEAD}>
                Rubric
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
              <span role="columnheader" className={cn(HEAD, "text-right")}>
                Next step
              </span>
            </div>
          </div>
          <div role="rowgroup" className="border-t border-line @min-[60rem]:border-t-0">
            {shown.map((exam) => {
              const badge = STAGE_BADGE[exam.stage];
              const action = examAction(exam);
              return (
                <div
                  key={`${exam.name} ${exam.meta}`}
                  role="row"
                  className={cn(ROW, "border-b border-line py-3.5 @min-[60rem]:min-h-16 @min-[60rem]:py-2")}
                >
                  <div role="cell" className="flex w-full min-w-0 flex-col gap-px @min-[60rem]:w-auto @min-[60rem]:pr-3">
                    <span className="text-sm leading-[19px] font-semibold text-ink">{exam.name}</span>
                    <span className="text-xs leading-4 text-muted">{exam.meta}</span>
                  </div>
                  <div role="cell" className="order-5 flex w-full items-center gap-1.5 @min-[60rem]:order-none @min-[60rem]:w-auto">
                    <ListChecks aria-hidden="true" size={14} className="shrink-0 text-muted" />
                    <span className="text-[13px] leading-[17px] text-ink-2">{rubricSummary(exam)}</span>
                  </div>
                  <div role="cell" className="order-2 font-mono text-[13px] text-ink-2 @min-[60rem]:order-none">
                    {exam.uploaded} / {exam.total}
                    <span aria-hidden="true" className="font-ui text-muted @min-[60rem]:hidden">
                      {" "}
                      scripts
                    </span>
                  </div>
                  <div role="cell" className="order-1 @min-[60rem]:order-none">
                    <span
                      className={cn(
                        "inline-flex items-center gap-[5px] rounded-full py-[3px] pr-[9px] pl-[7px] text-xs leading-4 font-semibold whitespace-nowrap",
                        badge.tone,
                      )}
                    >
                      <badge.icon aria-hidden="true" size={13} strokeWidth={2.2} className="shrink-0" />
                      {exam.stageLabel}
                    </span>
                  </div>
                  <div
                    role="cell"
                    className={cn(
                      "order-3 text-sm leading-[18px] font-semibold @min-[60rem]:order-none @min-[60rem]:text-right",
                      exam.average === null ? "text-muted @max-[60rem]:hidden" : "text-ink",
                    )}
                  >
                    {exam.average === null ? "—" : `${exam.average}%`}
                    <span aria-hidden="true" className="font-normal text-muted @min-[60rem]:hidden">
                      {" "}
                      average
                    </span>
                  </div>
                  <div role="cell" className="order-4 text-[13px] leading-[17px] text-muted @min-[60rem]:order-none @min-[60rem]:text-right">
                    <span aria-hidden="true" className="@min-[60rem]:hidden">
                      Updated{" "}
                    </span>
                    {exam.updated}
                  </div>
                  <div role="cell" className="order-6 w-full @min-[60rem]:order-none @min-[60rem]:w-auto @min-[60rem]:text-right">
                    <Button
                      href={action.href}
                      variant="secondary"
                      size="sm"
                      icon={ACTION_ICON[action.icon]}
                      aria-label={`${action.label}: ${exam.name}, ${exam.meta}`}
                    >
                      {action.label}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {shown.length === 0 ? (
          <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-6">
            <p className="text-sm leading-5 text-ink-2">{query.trim() ? `No exams match “${query.trim()}”.` : "No exams here yet."}</p>
            {query ? (
              <Button variant="ghost" size="sm" onClick={() => setQuery("")}>
                Clear search
              </Button>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-3 text-xs leading-4 text-muted">
          <p aria-live="polite">
            Showing {shown.length} of {exams.length} exams
          </p>
          <p>Every exam keeps its own rubric. Rubrix marks against it; you approve every mark.</p>
        </div>
      </section>
    </div>
  );
}
