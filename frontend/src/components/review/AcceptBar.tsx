"use client";

import { Check, CircleCheck, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatMark } from "@/lib/marks";
import { cn } from "@/lib/cn";

interface AcceptBarProps {
  question: number;
  /** The marks the teacher is about to accept. */
  total: number;
  approved: boolean;
  /** What just happened, read out politely; shown above the buttons once approved. */
  message: string;
  /** Move focus to Undo once approved, when the teacher clicked Accept. */
  focusUndo: boolean;
  onAccept: () => void;
  onUndo: () => void;
  className?: string;
}

/** The panel footer: the Enter shortcut hint and the one primary action. */
export function AcceptBar({ question, total, approved, message, focusUndo, onAccept, onUndo, className }: AcceptBarProps) {
  return (
    <div
      className={cn(
        "flex shrink-0 flex-wrap items-center justify-end gap-x-3 gap-y-2.5 border-t border-line bg-surface px-6 py-3.5",
        className,
      )}
    >
      <p role="status" className={approved ? "flex basis-full items-start gap-1.5 text-xs leading-4 font-medium text-ok-text" : "sr-only"}>
        {message}
      </p>

      {approved ? (
        <>
          <Button variant="ghost" icon={Undo2} onClick={onUndo} autoFocus={focusUndo}>
            Undo
          </Button>
          <button
            type="button"
            disabled
            className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-2 rounded-sm bg-ok-soft px-4 text-sm leading-5 font-semibold whitespace-nowrap text-ok-text max-md:min-h-11 max-md:flex-1"
          >
            <CircleCheck aria-hidden="true" size={16} strokeWidth={2} />
            Q{question} approved
          </button>
        </>
      ) : (
        <>
          <p className="mr-auto flex items-center gap-1.5 text-xs leading-4 text-muted max-md:hidden">
            <kbd className="rounded-[4px] border border-b-2 border-line-strong px-1.5 font-mono text-[11px] leading-[14px] text-ink-2">
              Enter
            </kbd>
            accept and go to Q{question + 1}
          </p>
          <Button icon={Check} onClick={onAccept} className="max-md:flex-1">
            Accept {formatMark(total)} marks
          </Button>
        </>
      )}
    </div>
  );
}
