"use client";

import { useEffect, useId, useRef } from "react";
import { ArrowRight, CircleCheck, CirclePause, Loader, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatRoll, type BatchRow } from "@/data/upload";
import { cn } from "@/lib/cn";
import type { MarkingRun } from "./useMarkingRun";

const scriptsWord = (n: number) => (n === 1 ? "script" : "scripts");

function titleFor(run: MarkingRun): string {
  const total = run.ids.length;
  if (run.status === "running") return `Marking ${total} ${scriptsWord(total)} against your rubric`;
  if (run.status === "done") return `${total} ${scriptsWord(total)} marked`;
  return "Marking stopped";
}

function noteFor(run: MarkingRun): string {
  if (run.status === "running") return "Rubrix marks every answer point by point. Nothing is final until you approve it in Review.";
  if (run.status === "done") return "Every answer has a suggested mark and the reason for it. Check them and approve them in Review.";
  if (run.done === 0) return "You stopped before any script was marked. They are all still ready to mark.";
  return `${run.done} of ${run.ids.length} ${scriptsWord(run.ids.length)} were marked before you stopped. The rest are still ready to mark.`;
}

const ICON = { running: Loader, done: CircleCheck, stopped: CirclePause } as const;

/** 04c: the marking run, from start to "Open review". */
export function MarkingRunPanel({
  run,
  rows,
  onCancel,
  onDismiss,
}: {
  run: MarkingRun;
  rows: readonly BatchRow[];
  onCancel: () => void;
  onDismiss: () => void;
}) {
  const titleId = useId();
  const panel = useRef<HTMLElement>(null);
  const total = run.ids.length;
  const current = run.status === "running" ? rows.find((row) => row.id === run.ids[run.done]) : undefined;
  const Icon = ICON[run.status];

  // Keep the keyboard on the panel: Cancel while it runs, then Open review (or Close).
  useEffect(() => {
    panel.current?.querySelector<HTMLElement>("[data-run-focus]")?.focus();
  }, [run.status]);

  return (
    <section
      ref={panel}
      aria-labelledby={titleId}
      className="flex flex-wrap items-center gap-x-5 gap-y-4 rounded-[12px] border-2 border-sky bg-surface px-5 py-5 md:flex-nowrap md:px-6"
    >
      <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-sky-soft text-sky max-md:hidden">
        <Icon size={22} strokeWidth={2} className={cn(run.status === "running" && "motion-safe:animate-spin")} />
      </span>
      <div className="flex min-w-0 flex-1 basis-[280px] flex-col gap-2.5">
        <div className="flex flex-col gap-0.5">
          <h2 id={titleId} className="text-lg leading-[23px] font-semibold text-ink">
            {titleFor(run)}
          </h2>
          <p className="text-[13px] leading-[18px] text-muted">{noteFor(run)}</p>
        </div>
        <div
          role="progressbar"
          aria-label="Scripts marked"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={run.done}
          aria-valuetext={`${run.done} of ${total} marked`}
          className={cn("h-2 overflow-hidden rounded-[4px]", run.status === "done" ? "bg-ok-soft" : "bg-berry-soft")}
        >
          <div
            className={cn("h-full rounded-[4px] transition-[width] duration-300", run.status === "done" ? "bg-ok" : "bg-berry")}
            style={{ width: `${(run.done / total) * 100}%` }}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p className="font-mono text-xs leading-4 font-medium text-ink-2">
            {run.done} of {total} marked
          </p>
          {current && (
            <p className="text-xs leading-4 text-muted">
              Now marking {current.name}
              {current.roll !== null && ` · ${formatRoll(current.roll)}`}
            </p>
          )}
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {run.status === "running" ? (
          <Button variant="secondary" icon={X} onClick={onCancel} data-run-focus="">
            Cancel
          </Button>
        ) : (
          <>
            {run.done > 0 && (
              <Button href="/teacher/review/" icon={ArrowRight} iconAfter data-run-focus="">
                Open review
              </Button>
            )}
            <Button variant="ghost" onClick={onDismiss} data-run-focus={run.done > 0 ? undefined : ""}>
              Close
            </Button>
          </>
        )}
      </div>
    </section>
  );
}
