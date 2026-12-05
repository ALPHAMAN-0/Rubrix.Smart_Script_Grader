"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Flag, Info, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { annualExam, nusrat } from "@/data/demo";
import { reviewBatch } from "@/data/review";
import { percent } from "@/lib/marks";
import { cn } from "@/lib/cn";

const iconButton =
  "btn grid size-9 shrink-0 place-items-center rounded-[8px] bg-surface text-ink-2 ring-1 ring-inset ring-line hover:text-ink hover:ring-line-strong hover:shadow-chip max-md:size-11";

/** Student, exam and batch position, with the script-level actions. */
export function ReviewTopBar({ className }: { className?: string }) {
  const [flagged, setFlagged] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const { scriptNumber, scripts, approved } = reviewBatch;

  const openScript = (number: number) =>
    setNote(`Script ${number} opens in the full version of Rubrix. This demo has ${nusrat.name}'s script only.`);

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
            <div className="h-full rounded-[2px] bg-ok" style={{ width: `${percent(approved, scripts)}%` }} />
          </div>
        </div>

        <div className="flex gap-1.5">
          <button type="button" aria-label="Previous script" className={iconButton} onClick={() => openScript(scriptNumber - 1)}>
            <ChevronLeft aria-hidden="true" size={16} strokeWidth={2} />
          </button>
          <button type="button" aria-label="Next script" className={iconButton} onClick={() => openScript(scriptNumber + 1)}>
            <ChevronRight aria-hidden="true" size={16} strokeWidth={2} />
          </button>
        </div>

        <Button
          variant="secondary"
          icon={Flag}
          aria-pressed={flagged}
          onClick={() => setFlagged((f) => !f)}
          className={cn("max-md:ml-auto", flagged && "bg-warn-soft! text-warn-text! ring-warn/60!")}
        >
          {flagged ? "Flagged" : "Flag script"}
        </Button>
      </div>

      <div role="status">
        {note && (
          <div className="flex items-center gap-2 border-t border-line bg-canvas px-4 py-1.5 text-xs leading-4 text-ink-2 md:px-6">
            <Info aria-hidden="true" size={14} className="shrink-0 text-muted" />
            <p className="flex-1">{note}</p>
            <button
              type="button"
              aria-label="Dismiss note"
              onClick={() => setNote(null)}
              className="grid size-6 shrink-0 place-items-center rounded-sm text-muted hover:bg-sunken hover:text-ink max-md:size-11"
            >
              <X aria-hidden="true" size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
