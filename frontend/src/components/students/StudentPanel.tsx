"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  ChartColumn,
  FileText,
  LifeBuoy,
  Minus,
  Smartphone,
  Target,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { useId } from "react";
import { Dialog } from "@/components/app/Dialog";
import { Button } from "@/components/ui/Button";
import { annualExam } from "@/data/demo";
import {
  FULL_MARKS,
  annualScore,
  changeSinceLast,
  changeWords,
  isImproving,
  needsSupport,
  previousExamName,
  studentActions,
  topicAverage,
  type ActionIcon,
  type Direction,
  type RosterStudent,
} from "@/data/students";
import { cn } from "@/lib/cn";
import { percent } from "@/lib/marks";
import { HistoryChart } from "./HistoryChart";
import { StudentBadge } from "./StudentBadge";

const CHANGE: Record<Direction, { icon: LucideIcon; tone: string; text: string }> = {
  up: { icon: ArrowUpRight, tone: "text-ok", text: "text-ok-text" },
  down: { icon: ArrowDownRight, tone: "text-pen", text: "text-pen-text" },
  flat: { icon: Minus, tone: "text-muted", text: "text-muted" },
};

const ACTION_ICON: Record<ActionIcon, LucideIcon> = { script: FileText, student: Smartphone, analytics: ChartColumn };

interface StudentPanelProps {
  student: RosterStudent;
  onClose: () => void;
  /** Focus target on close when the panel opened from the address, not from a click. */
  returnFocus: () => HTMLElement | null;
}

/** The student's side panel on the Students screen (12 Students, panel open). */
export function StudentPanel({ student, onClose, returnFocus }: StudentPanelProps) {
  const nameId = useId();
  const scoreId = useId();
  const score = annualScore(student);
  const change = changeWords(changeSinceLast(student));
  const { icon: ChangeIcon, tone, text } = CHANGE[change.direction];
  const actions = studentActions(student);

  return (
    <Dialog
      variant="drawer"
      labelledBy={nameId}
      closeLabel="Close student details"
      onClose={onClose}
      returnFocus={returnFocus}
      footer={
        <div className="flex gap-2.5 border-t border-line px-6 py-4">
          {actions.map((action) => (
            <Button
              key={action.href}
              href={action.href}
              variant={action.primary ? "primary" : "secondary"}
              icon={ACTION_ICON[action.icon]}
              className="flex-1"
            >
              {action.label}
            </Button>
          ))}
        </div>
      }
    >
      <div className="flex flex-col gap-6 px-6 pt-5 pb-6">
        <p className="flex h-8 items-center text-xs leading-4 font-semibold text-muted">Student</p>

        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3.5">
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-sky-soft text-[15px] font-semibold text-ink-2">
              {student.initials}
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <h2 id={nameId} className="font-display text-[26px] leading-[31px] text-ink">
                {student.name}
              </h2>
              <p className="text-[13px] leading-[18px] text-muted">{`Roll ${student.roll} · ${annualExam.classLabel}, Section ${annualExam.section}`}</p>
            </div>
          </div>
          {needsSupport(student) || isImproving(student) ? (
            <div className="flex flex-wrap gap-2">
              {needsSupport(student) ? <StudentBadge tone="warn" icon={LifeBuoy} label="Needs support" /> : null}
              {isImproving(student) ? <StudentBadge tone="ok" icon={TrendingUp} label="Improving" /> : null}
            </div>
          ) : null}
        </div>

        <section aria-labelledby={scoreId} className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 rounded-md bg-canvas p-4">
          <div className="flex flex-col gap-0.5">
            <p id={scoreId} className="text-xs leading-4 font-semibold text-muted">
              {annualExam.name}
            </p>
            <p className="flex items-end gap-2">
              <span className="text-[28px] leading-8 font-semibold text-ink tabular-nums">
                {score} / {FULL_MARKS}
              </span>
              <span className="pb-0.5 text-sm leading-5 text-muted">{percent(score, FULL_MARKS)}%</span>
            </p>
          </div>
          <p className={cn("flex items-center gap-1.5 text-xs leading-4 font-semibold", text)}>
            <ChangeIcon aria-hidden="true" size={14} className={cn("shrink-0", tone)} />
            {`${change.words} since ${previousExamName}`}
          </p>
        </section>

        <HistoryChart student={student} />

        <section className="flex flex-col gap-2.5">
          <h3 className="text-[15px] leading-5 font-semibold text-ink">Weakest topic</h3>
          <div className="flex gap-3 rounded-md p-3.5 ring-1 ring-line ring-inset">
            <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-warn-soft text-warn">
              <Target size={16} />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-sm leading-5 font-semibold text-ink">{student.weakestTopic}</p>
              <p className="text-xs leading-[17px] text-muted">
                Lost the most marks here this year. Class average on this topic: {topicAverage(student.weakestTopic)}%.
              </p>
            </div>
          </div>
        </section>
      </div>
    </Dialog>
  );
}
