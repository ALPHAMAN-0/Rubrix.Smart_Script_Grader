"use client";

import { GripVertical, Plus } from "lucide-react";
import { useId, useState } from "react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { annualExam, nusratAnswers } from "@/data/demo";
import { editingQuestion } from "@/data/exam";
import { formatMark, sumBy } from "@/lib/marks";
import { cn } from "@/lib/cn";

interface QuestionOutlineProps {
  /** The marks set on the question being edited, which may change live. */
  editingMarks: number;
}

/** Every question of the exam with its marks. Only question 3 has a full rubric in the demo. */
export function QuestionOutline({ editingMarks }: QuestionOutlineProps) {
  const headingId = useId();
  const [askedToAdd, setAskedToAdd] = useState(false);
  const questions = nusratAnswers.map((q) => ({ ...q, marks: q.number === editingQuestion ? editingMarks : q.max }));
  const total = sumBy(questions, (q) => q.marks);
  const full = annualExam.fullMarks;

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
          <StatusBadge status={total === full ? "approved" : "review"}>
            {formatMark(total)} of {formatMark(full)} marks set
          </StatusBadge>
        </span>
      </div>

      <ol aria-labelledby={headingId} className="grid gap-0.5 p-2 md:grid-flow-col md:grid-cols-2 md:grid-rows-3 xl:flex xl:flex-col">
        {questions.map((q) => {
          const current = q.number === editingQuestion;
          return (
            <li
              key={q.number}
              aria-current={current ? "true" : undefined}
              className={cn("flex items-center gap-2.5 rounded-[8px] px-2.5 py-[9px]", current && "bg-sunken")}
            >
              <GripVertical aria-hidden="true" size={14} className="shrink-0 text-line-strong" />
              <span className={cn("font-mono text-xs font-semibold", current ? "text-ink" : "text-muted")}>Q{q.number}</span>
              <span className={cn("min-w-0 flex-1 text-[13px] leading-[18px] text-ink", current ? "font-semibold" : "font-medium")}>
                {q.title}
              </span>
              <span className="text-[13px] leading-[17px] font-semibold text-ink-2 tabular-nums">
                {formatMark(q.marks)}
                <span className="sr-only"> marks</span>
              </span>
            </li>
          );
        })}
      </ol>

      <div className="border-t border-line">
        <button
          type="button"
          onClick={() => setAskedToAdd(true)}
          className="flex w-full items-center gap-2 px-[18px] py-3 text-[13px] leading-[17px] font-semibold text-ink transition-colors hover:bg-canvas max-md:min-h-11"
        >
          <Plus aria-hidden="true" size={16} />
          Add question
        </button>
        <p role="status" className={cn("text-xs leading-4 text-muted", askedToAdd && "px-[18px] pb-3")}>
          {askedToAdd ? "In this demo, only question 3 has a rubric to edit." : ""}
        </p>
      </div>
    </section>
  );
}
