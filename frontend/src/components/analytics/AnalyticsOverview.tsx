"use client";

import { Award, Calendar, ChevronDown, CircleCheck, LifeBuoy, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { annualExam, classScores, sectionBTrend, topScorer } from "@/data/demo";
import { compareExams, defaultCompare } from "@/data/analytics";
import { averagePercent, belowHalf, countPassed, highest } from "@/lib/analytics";
import { percent } from "@/lib/marks";
import { cn } from "@/lib/cn";
import { rollLabel, signedPoints } from "./format";
import { ShareButton } from "./ShareButton";

const { fullMarks, passMark } = annualExam;

interface Kpi {
  label: string;
  value: string;
  note: string;
  icon: LucideIcon;
  card: string;
  noteTone: string;
  iconTone: string;
}

function kpisFor(compare: string): Kpi[] {
  const average = averagePercent(classScores, fullMarks);
  const before = sectionBTrend.find((e) => e.exam === compare)?.percent ?? average;
  const change = average - before;
  const down = change < 0;
  return [
    {
      label: "Class average",
      value: `${average}%`,
      note: `${signedPoints(change)} vs ${compare}`,
      icon: down ? TrendingDown : TrendingUp,
      card: "border-sky bg-sky-soft",
      noteTone: down ? "font-semibold text-pen-text" : "font-semibold text-ok-text",
      iconTone: down ? "text-pen" : "text-ok",
    },
    {
      label: "Passed",
      value: `${countPassed(classScores, passMark)} of ${classScores.length}`,
      note: `Pass mark is ${passMark} of ${fullMarks} (${percent(passMark, fullMarks)}%)`,
      icon: CircleCheck,
      card: "border-ok bg-ok-soft",
      noteTone: "text-ink-2",
      iconTone: "text-muted",
    },
    {
      label: "Highest score",
      value: `${highest(classScores)} / ${fullMarks}`,
      note: `${topScorer.name}, ${rollLabel(topScorer.roll)}`,
      icon: Award,
      card: "border-sun bg-sun-soft",
      noteTone: "text-ink-2",
      iconTone: "text-muted",
    },
    {
      label: "Need support",
      value: `${belowHalf(classScores, fullMarks).length} students`,
      note: `Scored below half (under ${fullMarks / 2} of ${fullMarks})`,
      icon: LifeBuoy,
      card: "border-pen bg-pen-soft",
      noteTone: "font-semibold text-warn-text",
      iconTone: "text-warn",
    },
  ];
}

/** The page header (with the exam comparison) and the four key numbers it drives. */
export function AnalyticsOverview() {
  const [compare, setCompare] = useState<string>(defaultCompare);

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-[13px] leading-[18px] text-muted">
            Analytics · {annualExam.name}, all {annualExam.scripts} scripts approved by you
          </p>
          <h1 className="font-display text-[26px] leading-8 text-ink sm:text-[30px] sm:leading-9">
            {annualExam.subject}, {annualExam.classLabel} Section {annualExam.section}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
          <div className="relative">
            <Calendar aria-hidden="true" size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-2" />
            <select
              aria-label="Compare exams"
              value={compare}
              onChange={(e) => setCompare(e.target.value)}
              className="h-10 cursor-pointer appearance-none rounded-sm bg-surface pr-9 pl-[37px] text-sm font-semibold text-ink ring-1 ring-line-strong ring-inset max-md:h-11"
            >
              {compareExams.map((exam) => (
                <option key={exam} value={exam}>
                  {annualExam.name} vs {exam}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              size={14}
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted"
            />
          </div>
          <ShareButton />
        </div>
      </header>

      <section aria-label="Key numbers">
        <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpisFor(compare).map((kpi) => (
            <div key={kpi.label} className={cn("flex min-h-[110px] flex-col gap-1 rounded-md border-t-4 p-5", kpi.card)}>
              <dt className="text-xs leading-4 font-semibold text-muted">{kpi.label}</dt>
              <dd className="text-[28px] leading-8 font-semibold text-ink">{kpi.value}</dd>
              <dd className={cn("flex items-start gap-1.5 text-xs leading-4", kpi.noteTone)}>
                <kpi.icon aria-hidden="true" size={13} className={cn("mt-px shrink-0", kpi.iconTone)} />
                {kpi.note}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
