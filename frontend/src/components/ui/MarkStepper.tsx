"use client";

import { Minus, Plus } from "lucide-react";
import { formatMark, stepMark } from "@/lib/marks";
import { cn } from "@/lib/cn";

interface MarkStepperProps {
  /** What the marks are for; names the buttons for screen readers. */
  label: string;
  value: number;
  max: number;
  allowHalf?: boolean;
  onChange: (value: number) => void;
  /** Show "of 2" under the stepper. */
  showMax?: boolean;
  className?: string;
}

export function MarkStepper({ label, value, max, allowHalf = true, onChange, showMax = true, className }: MarkStepperProps) {
  const unit = allowHalf ? "half a mark" : "a mark";
  const button =
    "grid h-full w-[30px] max-md:w-11 place-items-center text-ink-2 transition-colors hover:bg-sunken hover:text-ink disabled:cursor-not-allowed disabled:text-line-strong disabled:hover:bg-transparent";

  return (
    <div className={cn("flex flex-col items-end gap-1", className)}>
      <div
        role="group"
        aria-label={`Marks for ${label}`}
        className="flex h-8 max-md:h-11 items-stretch overflow-hidden rounded-sm bg-surface ring-1 ring-inset ring-line-strong"
      >
        <button
          type="button"
          className={button}
          aria-label={`Take ${unit} off ${label}`}
          disabled={value <= 0}
          onClick={() => onChange(stepMark(value, -1, { max, allowHalf }))}
        >
          <Minus aria-hidden="true" size={14} />
        </button>
        <output
          role="status"
          aria-live="polite"
          className="grid w-[43px] place-items-center border-x border-line text-sm font-bold text-ink tabular-nums"
        >
          {formatMark(value)}
        </output>
        <button
          type="button"
          className={button}
          aria-label={`Add ${unit} to ${label}`}
          disabled={value >= max}
          onClick={() => onChange(stepMark(value, 1, { max, allowHalf }))}
        >
          <Plus aria-hidden="true" size={14} />
        </button>
      </div>
      {showMax && <span className="text-[11px] leading-none text-muted">of {formatMark(max)}</span>}
    </div>
  );
}
