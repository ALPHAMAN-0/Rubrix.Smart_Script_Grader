"use client";

import { useId } from "react";
import { markingRules, type QuestionRules, type RuleId } from "@/data/exam";
import { cn } from "@/lib/cn";

// Tailwind reads class names as written, so the knob styles are spelled out for each engine.
const SLIDER = [
  "h-4 w-full cursor-pointer appearance-none rounded-[2px] max-md:h-11",
  "[&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full",
  "[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-ink [&::-webkit-slider-thumb]:bg-surface",
  "[&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2",
  "[&::-moz-range-thumb]:border-ink [&::-moz-range-thumb]:bg-surface",
].join(" ");

interface MarkingRulesProps {
  rules: QuestionRules;
  /** "Accept answers in Bangla or English": the same choice as "Students may answer in". */
  bothLanguages: boolean;
  threshold: number;
  onToggle: (id: RuleId) => void;
  onThreshold: (value: number) => void;
}

/** The four marking switches and the confidence level below which Rubrix asks the teacher. */
export function MarkingRules({ rules, bothLanguages, threshold, onToggle, onThreshold }: MarkingRulesProps) {
  const headingId = useId();
  const sliderId = useId();
  const on: Record<RuleId, boolean> = {
    "half-marks": rules.halfMarks,
    "both-languages": bothLanguages,
    spelling: rules.spelling,
    "short-answers": rules.flagShort,
  };

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3.5 rounded-md bg-canvas p-5">
      <h3 id={headingId} className="text-[13px] leading-[17px] font-semibold text-ink">
        Marking rules for this question
      </h3>

      <ul className="flex flex-col gap-3.5 max-md:gap-0">
        {markingRules.map((rule) => (
          <li key={rule.id}>
            <button
              type="button"
              role="switch"
              aria-checked={on[rule.id]}
              onClick={() => onToggle(rule.id)}
              className="flex w-full items-center gap-3 rounded-sm text-left text-[13px] leading-[18px] text-ink-2 max-md:min-h-11"
            >
              <span className="flex-1">{rule.label}</span>
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-5 w-[34px] shrink-0 items-center rounded-full p-0.5 transition-colors",
                  on[rule.id] ? "justify-end bg-ink" : "justify-start bg-line-strong",
                )}
              >
                <span className="size-4 rounded-full bg-surface shadow-[0_1px_2px_#15171c33]" />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-2 border-t border-line pt-3">
        <div className="flex items-end justify-between gap-3">
          <label htmlFor={sliderId} className="flex-1 text-[13px] leading-[18px] text-ink-2">
            Send to me when Rubrix is less sure than
          </label>
          <output htmlFor={sliderId} className="text-sm leading-[18px] font-bold text-ink tabular-nums">
            {threshold}%
          </output>
        </div>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={100}
          step={5}
          value={threshold}
          aria-valuetext={`${threshold}%`}
          onChange={(e) => onThreshold(Number(e.target.value))}
          // The filled part of the track ends under the centre of the 16px knob.
          style={{
            background: `linear-gradient(to right, var(--ink) calc(8px + (100% - 16px) * ${threshold / 100}), var(--line-strong) 0) center / 100% 4px no-repeat`,
          }}
          className={SLIDER}
        />
      </div>
    </section>
  );
}
