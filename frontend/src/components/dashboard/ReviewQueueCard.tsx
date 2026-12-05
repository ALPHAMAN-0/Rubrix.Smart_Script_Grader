"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ScriptSheet } from "@/components/script/ScriptSheet";
import { annualExam, dashboardPipeline, nusrat } from "@/data/demo";
import { examHeading, handwritingToCheck, nextUpWordsToCheck, pipelineWith, stageCount, type DashboardCounts } from "@/data/dashboard";
import { percent } from "@/lib/marks";
import { cn } from "@/lib/cn";
import { useDashboardCounts } from "./useDashboard";

type StageTone = (typeof dashboardPipeline)[number]["tone"];

const TRACK: Record<StageTone, string> = {
  sky: "bg-sky-soft",
  teal: "bg-teal-soft",
  sun: "bg-sun-soft",
  berry: "bg-berry-soft",
  pen: "bg-pen-soft",
  ok: "bg-ok-soft",
};

const FILL: Record<StageTone, string> = {
  sky: "bg-sky",
  teal: "bg-teal",
  sun: "bg-sun",
  berry: "bg-berry",
  pen: "bg-pen",
  ok: "bg-ok",
};

const SMALL_NUMBERS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/** "Three" at the start of a sentence; digits past ten. */
function spellOut(n: number): string {
  return SMALL_NUMBERS[n] ?? String(n);
}

function Pipeline({ counts }: { counts: DashboardCounts }) {
  const total = annualExam.scripts;
  return (
    <ol
      aria-label={`Where the ${total} scripts are`}
      className="grid grid-cols-2 gap-x-2.5 gap-y-5 pt-1.5 pb-0.5 @xs:grid-cols-3 @2xl:grid-cols-6"
    >
      {pipelineWith(counts).map((stage) => (
        <li key={stage.key} className="flex min-w-0 flex-col gap-2">
          <span aria-hidden="true" className={cn("block h-1 rounded-[2px]", TRACK[stage.tone])}>
            <span
              className={cn("block h-full rounded-[2px]", FILL[stage.tone])}
              style={{ width: `${percent(stage.count, total)}%` }}
            />
          </span>
          <span className="flex items-end gap-0.5">
            <span
              className={cn(
                "text-[22px] leading-6 font-bold",
                stage.key === "approved" ? "text-pen" : stage.count === 0 ? "text-muted" : "text-ink",
              )}
            >
              {stage.count}
            </span>
            <span aria-hidden="true" className="text-xs leading-[18px] text-muted">
              /{total}
            </span>
            <span className="sr-only">of {total}</span>
          </span>
          <span className="text-xs leading-4 font-medium text-ink-2">{stage.label}</span>
        </li>
      ))}
    </ol>
  );
}

function NextUp() {
  return (
    <div className="flex flex-col gap-3 border-t border-line bg-canvas p-5 md:p-6 lg:w-[340px] lg:shrink-0 lg:border-t-0 lg:border-l">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-xs leading-4 font-semibold text-muted">Next up</h3>
        <p className="font-mono text-[11px] text-muted">
          Roll {nusrat.roll} · {nusrat.pages} pages
        </p>
      </div>
      {/* Cropped after "F = ma", as in the design: the start of the answer and its first marks. */}
      <ScriptSheet lines="answer" cropTo={300} className="max-w-[320px] lg:max-w-none" />
      <div className="flex flex-col gap-0.5">
        <p className="text-[15px] leading-5 font-semibold text-ink">{nusrat.name}</p>
        <p className="text-xs leading-[17px] text-muted">
          Suggested {nusrat.total} / {annualExam.fullMarks} · {nextUpWordsToCheck}{" "}
          {nextUpWordsToCheck === 1 ? "word" : "words"} to check
        </p>
      </div>
    </div>
  );
}

/** "Waiting for you": the review queue, the six-stage pipeline and the next script. */
export function ReviewQueueCard() {
  const counts = useDashboardCounts();
  return (
    <section
      aria-labelledby="queue-title"
      className="overflow-hidden rounded-[12px] border-2 border-sky bg-surface lg:flex"
    >
      <div className="@container flex min-w-0 flex-1 flex-col gap-[18px] p-5 md:p-7">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <StatusBadge status="review">Waiting for you</StatusBadge>
          <p className="text-[13px] leading-[18px] text-muted">{examHeading}</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <h2 id="queue-title" className="font-display text-[24px] leading-[30px] text-ink md:text-[28px] md:leading-[35px]">
            {counts.readyForReview} scripts are ready for your review
          </h2>
          <p className="max-w-[560px] text-sm leading-[22px] text-ink-2">
            Rubrix has marked {stageCount("marked")} of {annualExam.scripts} scripts against your rubric.{" "}
            {spellOut(handwritingToCheck)} of them have handwriting it wants you to check first.
          </p>
        </div>
        <Pipeline counts={counts} />
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 pt-1">
          <Button icon={ArrowRight} href="/teacher/review/">
            Continue reviewing
          </Button>
          <p className="text-[13px] leading-[18px] text-muted">
            Next: {nusrat.name}, Roll {nusrat.roll}
          </p>
        </div>
      </div>
      <NextUp />
    </section>
  );
}
