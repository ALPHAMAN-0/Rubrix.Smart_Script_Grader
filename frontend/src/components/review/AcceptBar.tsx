"use client";

import { ArrowRight, Check, CircleCheck, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { annualExam } from "@/data/demo";
import { examQuestions } from "@/data/exam-content";
import { formatMark } from "@/lib/marks";
import { cn } from "@/lib/cn";

interface AcceptBarProps {
  /** The open question. */
  question: number;
  /** The marks the teacher is about to accept. */
  total: number;
  /** The open question is approved. */
  approved: boolean;
  /** Where Accept (and Enter) goes next; null when it approves the last answer. */
  nextQuestion: number | null;
  /** The live script total once all six answers are approved, else null. */
  scriptDone: number | null;
  /** What just happened, read out politely. */
  message: string;
  /** The question "Undo" reopens: shown with the message after an approval. */
  undoQuestion: number | null;
  /** Move focus to "Open next script" when the script has just been approved. */
  focusNext: boolean;
  onAccept: () => void;
  onUndo: (question: number) => void;
  onOpenNextScript: () => void;
  className?: string;
}

/** The panel footer: the Enter shortcut hint and the one primary action, or the approved script. */
export function AcceptBar({
  question,
  total,
  approved,
  nextQuestion,
  scriptDone,
  message,
  undoQuestion,
  focusNext,
  onAccept,
  onUndo,
  onOpenNextScript,
  className,
}: AcceptBarProps) {
  const undo = (q: number, small = false) => (
    <Button key="undo" variant="ghost" size={small ? "sm" : "md"} icon={Undo2} onClick={() => onUndo(q)}>
      Undo
    </Button>
  );

  return (
    <div
      className={cn(
        "flex shrink-0 flex-wrap items-center justify-end gap-x-3 gap-y-2.5 border-t border-line bg-surface px-6 py-3.5",
        className,
      )}
    >
      {scriptDone !== null ? (
        <>
          <div role="status" className="flex basis-full items-center gap-2.5 rounded-[8px] bg-ok-soft px-3 py-2.5">
            <CircleCheck aria-hidden="true" size={18} className="shrink-0 text-ok" />
            <p className="flex flex-col gap-px">
              <span className="text-sm leading-5 font-bold text-ok-text">
                Script approved: {formatMark(scriptDone)} / {annualExam.fullMarks}
              </span>
              <span className="text-xs leading-4 text-ok-text">
                All {examQuestions.length} answers approved. Saved in this browser.
              </span>
            </p>
          </div>
          <div className="mr-auto">{undo(undoQuestion ?? question)}</div>
          <Button icon={ArrowRight} onClick={onOpenNextScript} autoFocus={focusNext} className="max-md:flex-1">
            Open next script
          </Button>
        </>
      ) : (
        <>
          {/* Always in the page so screen readers hear each message; takes no room while empty. */}
          <div className={message ? "flex basis-full items-center gap-2" : "sr-only"}>
            {message && <CircleCheck aria-hidden="true" size={14} className="shrink-0 text-ok" />}
            <p role="status" className="flex-1 text-xs leading-4 font-medium text-ok-text">
              {message}
            </p>
            {message && !approved && undoQuestion !== null && undo(undoQuestion, true)}
          </div>

          {approved ? (
            <>
              {undo(question)}
              <button
                type="button"
                disabled
                className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-2 rounded-sm bg-ok-soft px-4 text-sm leading-5 font-semibold whitespace-nowrap text-ok-text max-md:min-h-11 max-md:flex-1"
              >
                <CircleCheck aria-hidden="true" size={16} strokeWidth={2} />Q{question} approved
              </button>
            </>
          ) : (
            <>
              <p className="mr-auto flex items-center gap-1.5 text-xs leading-4 text-muted max-md:hidden">
                <kbd className="rounded-[4px] border border-b-2 border-line-strong px-1.5 font-mono text-[11px] leading-[14px] text-ink-2">
                  Enter
                </kbd>
                {nextQuestion === null ? "accept and finish the script" : `accept and go to Q${nextQuestion}`}
              </p>
              <Button key="accept" icon={Check} onClick={onAccept} className="max-md:flex-1">
                Accept {formatMark(total)} marks
              </Button>
            </>
          )}
        </>
      )}
    </div>
  );
}
