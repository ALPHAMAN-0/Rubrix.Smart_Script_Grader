import { useId } from "react";
import { CircleCheck, CircleDashed, PenLine, TriangleAlert, type LucideIcon } from "lucide-react";
import type { Answer, AnswerState } from "@/data/demo";
import { formatMark, sumBy } from "@/lib/marks";
import { cn } from "@/lib/cn";

// Status is an icon plus words, never colour alone.
const STATES: Record<AnswerState, { icon: LucideIcon; label: string; iconTone: string; textTone: string }> = {
  approved: { icon: CircleCheck, label: "Approved", iconTone: "text-ok", textTone: "text-muted" },
  reviewing: { icon: PenLine, label: "Reviewing now", iconTone: "text-pen", textTone: "font-semibold text-pen-text" },
  marked: { icon: CircleDashed, label: "Marked by Rubrix", iconTone: "text-muted", textTone: "text-muted" },
  check: { icon: TriangleAlert, label: "Check handwriting", iconTone: "text-warn", textTone: "font-semibold text-warn-text" },
};

const SEGMENT_TONE = { approved: "bg-ok", reviewing: "bg-pen", pending: "bg-line-strong" } as const;

interface AnswersNavigatorProps {
  answers: readonly Answer[];
  /** The answer on screen. */
  current: number;
  onOpen: (question: number) => void;
  className?: string;
}

/**
 * The script's answers with their state and marks, and the live script total.
 * Each answer opens with a click. From 1024 to 1279px the list folds into a strip of question numbers.
 */
export function AnswersNavigator({ answers, current, onOpen, className }: AnswersNavigatorProps) {
  const headingId = useId();
  const total = sumBy(answers, (a) => a.awarded);
  const max = sumBy(answers, (a) => a.max);
  const approvedCount = answers.filter((a) => a.state === "approved").length;
  const segmentState = (a: Answer) => (a.state === "approved" ? "approved" : a.state === "reviewing" ? "reviewing" : "pending");

  return (
    <section aria-labelledby={headingId} className={cn("flex flex-col bg-surface", className)}>
      <div className="flex items-center justify-between px-5 pt-[18px] pb-2.5 lg:max-xl:justify-center lg:max-xl:px-2">
        <h2 id={headingId} className="text-[13px] font-semibold text-ink lg:max-xl:text-xs">
          Answers
        </h2>
        <p className="text-xs text-muted lg:max-xl:sr-only">{answers.length} questions</p>
      </div>

      <ol aria-labelledby={headingId} className="flex flex-col gap-0.5 px-2.5 pb-3 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:max-xl:px-2">
        {answers.map((answer) => {
          const isCurrent = answer.number === current;
          const state = STATES[answer.state];
          const StateIcon = state.icon;
          return (
            <li key={answer.number} className="flex">
              <button
                type="button"
                aria-current={isCurrent ? "true" : undefined}
                aria-label={`Question ${answer.number}: ${answer.title}, ${state.label}, ${formatMark(answer.awarded)} of ${formatMark(answer.max)} marks`}
                onClick={() => onOpen(answer.number)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-[8px] px-3 py-2.5 text-left transition-colors lg:max-xl:justify-center lg:max-xl:px-0",
                  isCurrent ? "bg-sunken" : "hover:bg-canvas",
                )}
              >
                <span
                  className={cn(
                    "relative grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-bold",
                    isCurrent ? "bg-pen text-white" : "text-ink-2 ring-1 ring-inset ring-line-strong",
                  )}
                >
                  {answer.number}
                  {/* In the folded strip the state line is hidden, so the number carries its icon. */}
                  <span
                    aria-hidden="true"
                    className="absolute -right-1.5 -bottom-1 hidden size-3.5 place-items-center rounded-full bg-surface lg:max-xl:grid"
                  >
                    <StateIcon size={12} strokeWidth={2.2} className={state.iconTone} />
                  </span>
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-px lg:max-xl:sr-only">
                  <span className="text-[13px] leading-[18px] font-semibold text-ink">{answer.title}</span>
                  <span className={cn("flex items-center gap-[5px] text-xs leading-4", state.textTone)}>
                    <StateIcon aria-hidden="true" size={12} strokeWidth={2.2} className={cn("shrink-0", state.iconTone)} />
                    {state.label}
                  </span>
                </span>
                <span className="flex shrink-0 items-end gap-px lg:max-xl:sr-only">
                  <span className={cn("text-[15px] leading-[18px] font-bold tabular-nums", isCurrent ? "text-pen-text" : "text-ink")}>
                    {formatMark(answer.awarded)}
                  </span>
                  <span className="text-xs leading-[17px] text-muted">/{formatMark(answer.max)}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div role="group" aria-label="Script total" className="flex shrink-0 flex-col gap-2.5 border-t border-line p-5 lg:max-xl:px-2.5">
        <div className="flex items-end justify-between gap-1.5 lg:max-xl:flex-col lg:max-xl:items-center lg:max-xl:gap-0">
          <div className="flex flex-col lg:max-xl:sr-only">
            <p className="text-[13px] leading-[17px] font-semibold text-ink">Script total</p>
            <p className="text-xs leading-4 text-muted">
              {approvedCount} of {answers.length} answers approved
            </p>
          </div>
          <p className="flex items-end gap-[3px] whitespace-nowrap lg:max-xl:flex-col lg:max-xl:items-center lg:max-xl:gap-0">
            <span className="font-display text-[30px] leading-[30px] text-ink tabular-nums lg:max-xl:text-[22px] lg:max-xl:leading-6">
              {formatMark(total)}
            </span>
            <span className="text-sm leading-[18px] text-muted lg:max-xl:text-xs">/ {formatMark(max)}</span>
          </p>
        </div>
        <div aria-hidden="true" className="flex h-1.5 gap-[3px] lg:max-xl:gap-0.5">
          {answers.map((answer) => (
            <span
              key={answer.number}
              data-testid="approval-segment"
              data-state={segmentState(answer)}
              className={cn("h-full flex-1 rounded-[3px] transition-colors", SEGMENT_TONE[segmentState(answer)])}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
