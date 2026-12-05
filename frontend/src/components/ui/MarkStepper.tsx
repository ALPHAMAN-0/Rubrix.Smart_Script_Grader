"use client";

import { Minus, Plus } from "lucide-react";
import { formatMark, stepMark } from "@/lib/marks";
import { cn } from "@/lib/cn";

/** The words a stepper speaks and prints; English unless a screen passes others (e.g. Bangla). */
export interface MarkStepperLabels {
  /** The group's name: "Marks for States the law". */
  group: (label: string) => string;
  /** "Take half a mark off States the law"; `half` is false when only whole marks are allowed. */
  decrease: (label: string, half: boolean) => string;
  /** "Add half a mark to States the law". */
  increase: (label: string, half: boolean) => string;
  /** Under the stepper: "of 2". */
  max: (max: number) => string;
  /** The value in the middle: "1.5". */
  value: (value: number) => string;
}

const unitWords = (half: boolean) => (half ? "half a mark" : "a mark");

export const MARK_STEPPER_LABELS: MarkStepperLabels = {
  group: (label) => `Marks for ${label}`,
  decrease: (label, half) => `Take ${unitWords(half)} off ${label}`,
  increase: (label, half) => `Add ${unitWords(half)} to ${label}`,
  max: (max) => `of ${formatMark(max)}`,
  value: (value) => formatMark(value),
};

interface MarkStepperProps {
  /** What the marks are for; names the buttons for screen readers. */
  label: string;
  value: number;
  max: number;
  allowHalf?: boolean;
  onChange: (value: number) => void;
  /** Show "of 2" under the stepper. */
  showMax?: boolean;
  /** Other words for the names and numbers; anything left out stays English. */
  labels?: Partial<MarkStepperLabels>;
  className?: string;
}

export function MarkStepper({ label, value, max, allowHalf = true, onChange, showMax = true, labels, className }: MarkStepperProps) {
  const words = { ...MARK_STEPPER_LABELS, ...labels };
  const button =
    "grid h-full w-[30px] max-md:w-11 place-items-center text-ink-2 transition-colors hover:bg-sunken hover:text-ink disabled:cursor-not-allowed disabled:text-line-strong disabled:hover:bg-transparent";

  return (
    <div className={cn("flex flex-col items-end gap-1", className)}>
      <div
        role="group"
        aria-label={words.group(label)}
        className="flex h-8 max-md:h-11 items-stretch overflow-hidden rounded-sm bg-surface ring-1 ring-inset ring-line-strong"
      >
        <button
          type="button"
          className={button}
          aria-label={words.decrease(label, allowHalf)}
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
          {words.value(value)}
        </output>
        <button
          type="button"
          className={button}
          aria-label={words.increase(label, allowHalf)}
          disabled={value >= max}
          onClick={() => onChange(stepMark(value, 1, { max, allowHalf }))}
        >
          <Plus aria-hidden="true" size={14} />
        </button>
      </div>
      {showMax && <span className="text-[11px] leading-none text-muted">{words.max(max)}</span>}
    </div>
  );
}
