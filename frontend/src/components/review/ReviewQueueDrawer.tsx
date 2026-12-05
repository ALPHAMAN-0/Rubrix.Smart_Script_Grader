"use client";

import { ArrowLeft, ChevronLeft, ChevronRight, CircleCheck, Flag, Info, PenLine, TrendingDown, TriangleAlert } from "lucide-react";
import { Dialog } from "@/components/app/Dialog";
import { Button } from "@/components/ui/Button";
import { annualExam, nusrat } from "@/data/demo";
import { reviewQueue, type QueueScript } from "@/data/review";
import { formatMark } from "@/lib/marks";
import { cn } from "@/lib/cn";

const firstName = nusrat.name.split(" ")[0];
const roll = (n: number) => `Roll ${String(n).padStart(2, "0")}`;

interface ReviewQueueDrawerProps {
  /** Index of the script picked in the queue (0 is Nusrat's, on screen). */
  selected: number;
  onSelect: (index: number) => void;
  onClose: () => void;
  /** Nusrat's script as the teacher left it: live total, approval, words still to check, flag. */
  nusratLive: { total: number; approved: boolean; wordsToCheck: number; flagged: boolean };
}

function Badge({ icon: Icon, tone, children }: { icon: typeof Flag; tone: "warn" | "muted"; children: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-[7px] py-px text-[11px] leading-[15px] font-semibold whitespace-nowrap",
        tone === "warn" ? "bg-warn-soft text-warn-text" : "bg-sunken text-ink-2",
      )}
    >
      <Icon aria-hidden="true" size={11} className={tone === "warn" ? "text-warn" : undefined} />
      {children}
    </span>
  );
}

/** "05c Review Queue": the scripts Rubrix marked that wait for the teacher, Nusrat's first. */
export function ReviewQueueDrawer({ selected, onSelect, onClose, nusratLive }: ReviewQueueDrawerProps) {
  const last = reviewQueue.length - 1;

  const entry = (script: QueueScript, index: number) => {
    const isNusrat = script.demo;
    const isSelected = index === selected;
    const total = isNusrat ? nusratLive.total : script.suggested;
    const words = isNusrat ? nusratLive.wordsToCheck : script.wordsToCheck;
    const firstNameOf = script.name.split(" ")[0];
    return (
      <li key={script.roll} className="flex flex-col">
        <button
          type="button"
          aria-current={isSelected ? "true" : undefined}
          onClick={() => onSelect(index)}
          className={cn(
            "flex w-full items-center gap-3 rounded-[8px] px-3 py-2.5 text-left transition-colors",
            isNusrat && "bg-sunken",
            isSelected ? "ring-[1.5px] ring-ink ring-inset" : !isNusrat && "hover:bg-canvas",
            isSelected && !isNusrat && "rounded-b-none",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold",
              isNusrat ? "bg-pen text-white" : "bg-sky-soft text-ink",
            )}
          >
            {script.initials}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-[13px] leading-[17px] font-semibold text-ink">{script.name}</span>
            <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs leading-4 text-muted">
              {isNusrat &&
                (nusratLive.approved ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-ok-text">
                    <CircleCheck aria-hidden="true" size={12} className="text-ok" />
                    Approved
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-pen-text">
                    <PenLine aria-hidden="true" size={12} className="text-pen" />
                    Reviewing now
                  </span>
                ))}
              <span className="whitespace-nowrap">
                Script {script.scriptNumber} · {roll(script.roll)}
              </span>
              {words > 0 && (
                <Badge icon={TriangleAlert} tone="warn">
                  {words === 1 ? "1 word to check" : `${words} words to check`}
                </Badge>
              )}
              {script.belowHalf && (
                <Badge icon={TrendingDown} tone="muted">
                  Below half marks
                </Badge>
              )}
              {isNusrat && nusratLive.flagged && (
                <Badge icon={Flag} tone="warn">
                  Flagged
                </Badge>
              )}
            </span>
          </span>
          <span className="flex shrink-0 items-end gap-px">
            <span className="text-[15px] leading-[18px] font-bold text-ink tabular-nums">{formatMark(total)}</span>
            <span className="text-xs leading-[17px] text-muted">/{annualExam.fullMarks}</span>
          </span>
        </button>
        {isSelected && !isNusrat && (
          <p className="flex items-start gap-2 rounded-b-[8px] bg-canvas px-3 py-2 text-xs leading-[17px] text-ink-2 ring-[1.5px] ring-ink ring-inset">
            <Info aria-hidden="true" size={14} className="mt-px shrink-0 text-muted" />
            <span>
              {script.name}&apos;s pages are not part of this demo. Only {nusrat.name}&apos;s script is drawn, so{" "}
              {firstNameOf}&apos;s script can&apos;t be opened here. Rubrix suggested {formatMark(script.suggested)} out of{" "}
              {annualExam.fullMarks}.
            </span>
          </p>
        )}
      </li>
    );
  };

  return (
    <Dialog
      variant="drawer"
      title="Review queue"
      description={`${reviewQueue.length} scripts waiting · ${annualExam.name}, Section ${annualExam.section}`}
      closeLabel="Close review queue"
      onClose={onClose}
      footer={
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-line px-6 py-3.5">
          <Button variant="secondary" size="sm" icon={ChevronLeft} disabled={selected === 0} onClick={() => onSelect(selected - 1)}>
            Previous
          </Button>
          <Button variant="secondary" size="sm" icon={ChevronRight} disabled={selected === last} onClick={() => onSelect(selected + 1)}>
            Next
          </Button>
          <Button size="sm" icon={ArrowLeft} onClick={onClose} className="ml-auto">
            Back to {firstName}&apos;s script
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-1 px-3 py-2.5">
        {selected === 0 && (
          <p role="status" className="px-3 pt-1 text-xs leading-4 text-muted">
            {nusrat.name}&apos;s script is on screen. It is first in the queue.
          </p>
        )}
        <div aria-hidden="true" className="flex justify-between px-3 pt-1 text-[11px] leading-[15px] font-semibold text-muted">
          <span>Script</span>
          <span>Rubrix&apos;s total</span>
        </div>
        <ol aria-label="Scripts waiting" className="flex flex-col gap-0.5">
          {reviewQueue.map(entry)}
        </ol>
      </div>
    </Dialog>
  );
}
