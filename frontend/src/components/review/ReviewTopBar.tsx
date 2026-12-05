"use client";

import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, Flag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { annualExam, nusrat } from "@/data/demo";
import { reviewBatch } from "@/data/review";
import { percent } from "@/lib/marks";
import { cn } from "@/lib/cn";

const iconButton =
  "btn grid size-9 shrink-0 place-items-center rounded-[8px] bg-surface text-ink-2 ring-1 ring-inset ring-line hover:text-ink hover:ring-line-strong hover:shadow-chip max-md:size-11";

const textButton = "link-draw shrink-0 text-xs leading-4 font-bold text-warn-text max-md:min-h-11";

interface ReviewTopBarProps {
  /** Scripts approved in the batch, Nusrat's included once she is done. */
  approved: number;
  flagged: boolean;
  flagReason?: string;
  /** Open the review queue one script back or on. */
  onPrevious: () => void;
  onNext: () => void;
  /** Open the flag form (to flag, or to change the reason). */
  onFlag: () => void;
  onRemoveFlag: () => void;
  className?: string;
}

/** Student, exam and batch position, with the script-level actions. */
export function ReviewTopBar({ approved, flagged, flagReason, onPrevious, onNext, onFlag, onRemoveFlag, className }: ReviewTopBarProps) {
  const { scriptNumber, scripts } = reviewBatch;

  return (
    <div className={cn("border-b border-line bg-surface", className)}>
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 md:px-6 lg:h-[67px] lg:flex-nowrap lg:gap-5 lg:py-0">
        <Link href="/teacher/" aria-label="Back to home" className={iconButton}>
          <ArrowLeft aria-hidden="true" size={16} strokeWidth={2} />
        </Link>

        <div className="flex min-w-0 flex-1 basis-56 flex-col">
          <p className="truncate text-xs leading-4 text-muted">
            {annualExam.name} · {annualExam.subject} · {annualExam.classLabel}, Section {annualExam.section}
          </p>
          <div className="flex min-w-0 items-center gap-2.5">
            <h1 className="truncate font-display text-[21px] leading-[26px] font-normal text-ink">{nusrat.name}</h1>
            <span className="shrink-0 rounded-[4px] bg-sunken px-2 py-0.5 font-mono text-xs font-medium text-ink-2">
              Roll {nusrat.roll}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 max-lg:order-last max-lg:basis-full lg:w-[220px]">
          <div className="flex justify-between gap-3 text-xs leading-4">
            <span className="font-semibold text-ink">
              Script {scriptNumber} of {scripts}
            </span>
            <span className="text-muted">{approved} approved</span>
          </div>
          <div
            role="progressbar"
            aria-label="Scripts approved"
            aria-valuemin={0}
            aria-valuemax={scripts}
            aria-valuenow={approved}
            className="h-1 overflow-hidden rounded-[2px] bg-sunken"
          >
            <div className="h-full rounded-[2px] bg-ok transition-[width] duration-300" style={{ width: `${percent(approved, scripts)}%` }} />
          </div>
        </div>

        <div className="flex gap-1.5">
          <button type="button" aria-label="Previous script" aria-haspopup="dialog" className={iconButton} onClick={onPrevious}>
            <ChevronLeft aria-hidden="true" size={16} strokeWidth={2} />
          </button>
          <button type="button" aria-label="Next script" aria-haspopup="dialog" className={iconButton} onClick={onNext}>
            <ChevronRight aria-hidden="true" size={16} strokeWidth={2} />
          </button>
        </div>

        <Button
          variant="secondary"
          icon={Flag}
          aria-haspopup="dialog"
          onClick={onFlag}
          className={cn("max-md:ml-auto", flagged && "bg-warn-soft! text-warn-text! ring-warn/60!")}
        >
          {flagged ? "Flagged" : "Flag script"}
        </Button>
      </div>

      {flagged && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-warn/30 bg-warn-soft px-4 py-1.5 md:px-6">
          <Flag aria-hidden="true" size={14} className="shrink-0 text-warn" />
          <p className="min-w-0 flex-1 text-xs leading-4 font-semibold text-warn-text">Flagged: {flagReason}</p>
          <button type="button" aria-haspopup="dialog" onClick={onFlag} className={textButton}>
            Change
          </button>
          <button type="button" onClick={onRemoveFlag} className={textButton}>
            Remove flag
          </button>
        </div>
      )}
    </div>
  );
}
