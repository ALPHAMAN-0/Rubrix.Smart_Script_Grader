"use client";

import Link from "next/link";
import { ArrowRight, ImageOff, ScanText, UserSearch, type LucideIcon } from "lucide-react";
import { classShort, commonSlip, stageCount, weakestTopic, type NeedKind } from "@/data/dashboard";
import { useDashboardCounts, useNeeds } from "./useDashboard";

const NEED_ICON: Record<NeedKind, LucideIcon> = {
  blurry: ImageOff,
  handwriting: ScanText,
  noRoll: UserSearch,
};

const CARD = "rounded-[12px] border border-line bg-surface";
const CARD_TITLE = "text-base leading-[21px] font-semibold text-ink";
const TEXT_LINK =
  "link-draw inline-flex items-center gap-1 self-start font-semibold text-ink max-md:min-h-11";

/** Scripts Rubrix could not finish on its own. */
export function NeedsYourEyes() {
  const needs = useNeeds();
  return (
    <section aria-labelledby="needs-title" className={`${CARD} overflow-hidden`}>
      <div className="flex items-center justify-between gap-3 px-5 pt-[18px] pb-1.5">
        <h2 id="needs-title" className={CARD_TITLE}>
          Needs your eyes
        </h2>
        <p className="text-xs leading-4 text-muted">{needs.length} {needs.length === 1 ? "script" : "scripts"}</p>
      </div>
      <ul>
        {needs.map((item) => {
          const Icon = NEED_ICON[item.kind];
          return (
            <li key={item.kind} className="flex gap-3 border-b border-line px-5 py-3 last:border-b-0">
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-warn-soft text-warn">
                <Icon size={16} strokeWidth={2} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="text-[13px] leading-[18px] font-semibold text-ink">{item.who}</p>
                <p className="text-[13px] leading-[19px] text-ink-2">{item.what}</p>
                <Link href={item.href} className={`${TEXT_LINK} text-xs leading-[19px] font-bold`}>
                  {item.action}
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** "Class 9B so far": the weakest topic and the most common slip. */
export function ClassSnapshot() {
  const { approved } = useDashboardCounts();
  return (
    <section aria-labelledby="snapshot-title" className={`${CARD} flex flex-col gap-3.5 p-5`}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 id="snapshot-title" className={CARD_TITLE}>
          {classShort} so far
        </h2>
        <p className="text-xs leading-4 text-muted">{approved} approved scripts</p>
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-end justify-between gap-3">
          <div className="flex min-w-0 flex-col">
            <p className="text-xs leading-4 text-muted">Weakest topic</p>
            <p id="weakest-topic" className="text-sm leading-5 font-semibold text-ink">
              {weakestTopic.name}
            </p>
          </div>
          <p className="text-xl leading-6 font-bold text-pen">{weakestTopic.percent}%</p>
        </div>
        <div
          role="meter"
          aria-labelledby="weakest-topic"
          aria-valuenow={weakestTopic.percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={`${weakestTopic.percent}% average`}
          className="h-1.5 rounded-[3px] bg-sunken"
        >
          <div className="h-full rounded-[3px] bg-pen" style={{ width: `${weakestTopic.percent}%` }} />
        </div>
      </div>
      <div className="flex flex-col gap-0.5 border-t border-line pt-3">
        <p className="text-xs leading-4 text-muted">Most common slip</p>
        <p className="text-sm leading-5 font-semibold text-ink">
          {commonSlip.text} in {commonSlip.scripts} of {stageCount("marked")} marked scripts
        </p>
      </div>
      <Link href="/teacher/analytics/" className={`${TEXT_LINK} text-[13px] leading-[18px]`}>
        Open class analytics
        <ArrowRight aria-hidden="true" size={14} strokeWidth={2} />
      </Link>
    </section>
  );
}
