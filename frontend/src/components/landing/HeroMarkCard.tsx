"use client";

import { useState } from "react";
import { Check, CheckCheck, CircleCheck, CircleMinus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { q3, q3Rubric } from "@/data/demo";
import { formatHandMark, formatMark, sumBy } from "@/lib/marks";
import { cn } from "@/lib/cn";

/** The floating card in the hero: question 3's suggested marks, ready to accept. */
export function HeroMarkCard({ className }: { className?: string }) {
  const [accepted, setAccepted] = useState(false);
  const total = sumBy(q3Rubric, (p) => p.awarded);
  const max = sumBy(q3Rubric, (p) => p.max);

  return (
    <div className={cn("flex flex-col gap-3 rounded-[14px] bg-surface p-[18px] shadow-float ring-1 ring-line ring-inset", className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-muted">
          Question {q3.number} · {q3.topic}
        </p>
        <p className="flex items-end gap-[3px] whitespace-nowrap">
          <span className="sr-only">Suggested total </span>
          <span className="text-[22px] leading-6 font-bold text-ink tabular-nums">{formatMark(total)}</span>
          <span className="text-[13px] leading-5 text-muted">/ {formatMark(max)}</span>
        </p>
      </div>

      <ul className="flex flex-col gap-3">
        {q3Rubric.map((point) => {
          const full = point.awarded === point.max;
          const Icon = full ? CircleCheck : CircleMinus;
          return (
            <li key={point.id} className="flex items-center gap-2">
              <Icon aria-hidden="true" size={15} className={cn("shrink-0", full ? "text-ok" : "text-warn")} />
              <span className="min-w-0 flex-1 text-[13px] leading-[18px] text-ink">{point.short}</span>
              <span className="font-mono text-xs whitespace-nowrap text-ink-2">
                {formatHandMark(point.awarded)} of {point.max}
              </span>
            </li>
          );
        })}
      </ul>

      <Button
        icon={accepted ? CheckCheck : Check}
        aria-pressed={accepted}
        onClick={() => setAccepted((v) => !v)}
        className="w-full aria-pressed:bg-ok-text aria-pressed:hover:bg-ok-text"
      >
        Accept {formatMark(total)} marks
      </Button>
      <p role="status" className="-mt-1 text-xs leading-4 font-medium text-ok-text empty:hidden">
        {accepted ? "Accepted in this demo. Nothing is sent." : ""}
      </p>
    </div>
  );
}
