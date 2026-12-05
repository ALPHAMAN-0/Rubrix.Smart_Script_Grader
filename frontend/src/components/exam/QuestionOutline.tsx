"use client";

import { GripVertical, Plus } from "lucide-react";
import { useId, type ReactNode } from "react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { DraftQuestion } from "@/data/exam";
import { formatMark, sumBy } from "@/lib/marks";
import { cn } from "@/lib/cn";

interface QuestionOutlineProps {
  questions: readonly DraftQuestion[];
  openIndex: number;
  /** From the exam details: the questions should add up to this. */
  fullMarks: number;
  onOpen: (index: number) => void;
  onAdd: () => void;
  /** A short note under "Add question", e.g. "Question 7 removed. Undo". */
  notice?: ReactNode;
}

/** Every question of the exam with its marks; the open one is highlighted. */
export function QuestionOutline({ questions, openIndex, fullMarks, onOpen, onAdd, notice }: QuestionOutlineProps) {
  const headingId = useId();
  const total = sumBy(questions, (q) => q.marks);

  return (
    <section
      aria-labelledby={headingId}
      className="flex shrink-0 flex-col overflow-hidden rounded-[12px] bg-surface ring-1 ring-line ring-inset xl:w-[232px]"
    >
      <div className="flex flex-col items-start gap-2 border-b border-line px-[18px] pt-[18px] pb-3.5">
        <h2 id={headingId} className="text-[15px] leading-5 font-semibold text-ink">
          Questions
        </h2>
        <span aria-live="polite">
          <StatusBadge status={total === fullMarks ? "approved" : "review"}>
            {formatMark(total)} of {formatMark(fullMarks)} marks set
          </StatusBadge>
        </span>
      </div>

      <ol aria-labelledby={headingId} className="grid gap-0.5 p-2 md:grid-cols-2 xl:flex xl:flex-col">
        {questions.map((q, i) => {
          const open = i === openIndex;
          return (
            <li key={q.id}>
              <button
                type="button"
                aria-current={open ? "true" : undefined}
                onClick={() => onOpen(i)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-[9px] text-left transition-colors max-md:min-h-11",
                  open ? "bg-sunken" : "hover:bg-canvas",
                )}
              >
                {/* Order changes with the move buttons in the editor; the grip is a visual cue only. */}
                <GripVertical aria-hidden="true" size={14} className="shrink-0 text-line-strong" />
                <span className={cn("font-mono text-xs font-semibold", open ? "text-ink" : "text-muted")}>Q{i + 1}</span>
                <span
                  className={cn(
                    "min-w-0 flex-1 text-[13px] leading-[18px]",
                    q.title ? "text-ink" : "text-muted italic",
                    open ? "font-semibold" : "font-medium",
                  )}
                >
                  {q.title || "Untitled question"}
                </span>
                <span className="text-[13px] leading-[17px] font-semibold text-ink-2 tabular-nums">
                  {formatMark(q.marks)}
                  <span className="sr-only"> marks</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="border-t border-line">
        <button
          type="button"
          onClick={onAdd}
          className="flex w-full items-center gap-2 px-[18px] py-3 text-[13px] leading-[17px] font-semibold text-ink transition-colors hover:bg-canvas max-md:min-h-11"
        >
          <Plus aria-hidden="true" size={16} />
          Add question
        </button>
        <div role="status" className="flex flex-wrap items-center gap-x-2 px-[18px] text-xs leading-4 text-muted empty:hidden [&:not(:empty)]:pb-3">
          {notice}
        </div>
      </div>
    </section>
  );
}
