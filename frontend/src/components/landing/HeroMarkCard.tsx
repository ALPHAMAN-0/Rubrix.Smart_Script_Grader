"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, CheckCheck, CircleCheck, CircleMinus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { q3Rubric } from "@/data/demo";
import { landing, REVIEW_PATH, type Lang } from "@/data/landing";
import { sumBy } from "@/lib/marks";
import { cn } from "@/lib/cn";

/**
 * The floating card in the hero: question 3's suggested marks, ready to accept.
 * Accepting is a demo toggle (nothing is sent); once accepted, the card leads to the script itself.
 */
export function HeroMarkCard({ lang = "en", className }: { lang?: Lang; className?: string }) {
  const t = landing[lang].markCard;
  const [accepted, setAccepted] = useState(false);
  const total = sumBy(q3Rubric, (p) => p.awarded);
  const max = sumBy(q3Rubric, (p) => p.max);

  return (
    <div className={cn("flex flex-col gap-3 rounded-[14px] bg-surface p-[18px] shadow-float ring-1 ring-line ring-inset", className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-muted">{t.heading}</p>
        <p className="flex items-end gap-[3px] whitespace-nowrap">
          <span className="sr-only">{t.suggestedTotal} </span>
          <span className="text-[22px] leading-6 font-bold text-ink tabular-nums">{t.mark(total)}</span>
          <span className="text-[13px] leading-5 text-muted">/ {t.mark(max)}</span>
        </p>
      </div>

      <ul className="flex flex-col gap-3">
        {q3Rubric.map((point) => {
          const full = point.awarded === point.max;
          const Icon = full ? CircleCheck : CircleMinus;
          return (
            <li key={point.id} className="flex items-center gap-2">
              <Icon aria-hidden="true" size={15} className={cn("shrink-0", full ? "text-ok" : "text-warn")} />
              <span className="min-w-0 flex-1 text-[13px] leading-[18px] text-ink">{t.point(point)}</span>
              <span className={cn("text-xs whitespace-nowrap text-ink-2", t.numberFont)}>{t.pointValue(point)}</span>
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
        {t.accept(t.mark(total))}
      </Button>
      <p role="status" className="-mt-1 text-xs leading-4 font-medium text-ok-text empty:hidden">
        {accepted ? t.accepted : ""}
      </p>
      {accepted && (
        <Link
          href={REVIEW_PATH}
          className="group inline-flex w-fit items-center gap-1.5 text-[13px] leading-5 font-semibold text-ink max-md:min-h-11"
        >
          <span className="underline decoration-line-strong decoration-[1.5px] underline-offset-[3px] transition-colors group-hover:decoration-ink">
            {t.open}
          </span>
          <ArrowRight aria-hidden="true" size={14} />
        </Link>
      )}
    </div>
  );
}
