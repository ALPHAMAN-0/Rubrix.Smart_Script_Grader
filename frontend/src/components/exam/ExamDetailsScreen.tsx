"use client";

import { ArrowRight, Calendar, ChevronDown, Eye, Flag, ListChecks, Timer, Users, type LucideIcon } from "lucide-react";
import { useId, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  classOptions,
  durationLabel,
  durationOptions,
  examDateLabel,
  examTitle,
  marksSet,
  savedLabel,
  sectionOptions,
  sectionStudents,
  subjectOptions,
  updateDetails,
  type ExamDetails,
} from "@/data/exam";
import { formatMark, percent } from "@/lib/marks";
import { cn } from "@/lib/cn";
import { ExamHeader, SavedNote, SetupSteps } from "./ExamHeader";
import { NumberField } from "./NumberField";
import { useExamDraft } from "./useExamDraft";

const control = "h-10 w-full rounded-[8px] bg-surface px-3 text-sm font-medium text-ink ring-1 ring-line-strong ring-inset max-md:h-11";
const FULL_MARKS_MAX = 100;

interface FieldProps {
  label: string;
  hint?: string;
  className?: string;
  children: (props: { id: string; describedBy?: string }) => ReactNode;
}

function Field({ label, hint, className, children }: FieldProps) {
  const id = useId();
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-[13px] leading-[17px] font-semibold text-ink">
        {label}
      </label>
      {children({ id, describedBy: hint ? `${id}-hint` : undefined })}
      {hint && (
        <p id={`${id}-hint`} className="text-xs leading-4 text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

function Select({ id, value, onChange, children }: { id: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
  return (
    <div className="relative">
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cn(control, "cursor-pointer appearance-none pr-9")}>
        {children}
      </select>
      <ChevronDown aria-hidden="true" size={16} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" />
    </div>
  );
}

function GlanceItem({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2.5 text-[13px] leading-[19px] text-ink-2">
      <Icon aria-hidden="true" size={16} className="mt-px shrink-0 text-ink-2" />
      <span>{children}</span>
    </li>
  );
}

/** 03b Exam Details: step 1 of setting up the exam. Every change is saved in this browser. */
export function ExamDetailsScreen() {
  const { draft, change, edited } = useExamDraft();
  const glanceId = useId();
  const { details } = draft;
  const set = (patch: Partial<ExamDetails>) => change((d) => updateDetails(d, patch));
  const total = marksSet(draft);
  const students = sectionStudents[details.section];
  const passPercent = percent(details.passMark, details.fullMarks);
  const fullMin = Math.max(1, details.passMark);

  return (
    <div className="flex flex-col gap-[22px]">
      <ExamHeader crumb="New exam" title={examTitle(details)}>
        <SavedNote>{savedLabel(edited ? draft.savedAt : null)}</SavedNote>
        <Button href="/student/" variant="secondary" icon={Eye}>
          Preview as student
        </Button>
        <Button href="/teacher/exams/new/" icon={ArrowRight}>
          Next: questions &amp; rubric
        </Button>
      </ExamHeader>

      <SetupSteps current="details" />

      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <form
          aria-labelledby={`${glanceId}-details`}
          onSubmit={(e) => e.preventDefault()}
          className="flex min-w-0 flex-1 flex-col gap-6 rounded-[12px] bg-surface p-5 ring-1 ring-line ring-inset sm:p-7"
        >
          <div className="flex flex-col gap-0.5">
            <p className="text-xs leading-4 text-muted">Step 1 of 4</p>
            <h2 id={`${glanceId}-details`} className="font-display text-2xl leading-[29px] text-ink">
              Exam details
            </h2>
            <p className="text-[13px] leading-[18px] text-muted">Students see the exam name, subject and date on their result.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_240px]">
            <Field label="Exam name">
              {({ id }) => <input id={id} value={details.name} onChange={(e) => set({ name: e.target.value })} className={control} />}
            </Field>
            <Field label="Subject">
              {({ id }) => (
                <Select id={id} value={details.subject} onChange={(subject) => set({ subject })}>
                  {subjectOptions.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </Select>
              )}
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Class">
              {({ id }) => (
                <Select id={id} value={details.classLabel} onChange={(classLabel) => set({ classLabel })}>
                  {classOptions.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Section">
              {({ id }) => (
                <Select id={id} value={details.section} onChange={(section) => set({ section })}>
                  {sectionOptions.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </Select>
              )}
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Date">
              {({ id }) => <input id={id} type="date" value={details.date} onChange={(e) => set({ date: e.target.value })} className={control} />}
            </Field>
            <Field label="Starts at">
              {({ id }) => (
                <input id={id} type="time" value={details.startTime} onChange={(e) => set({ startTime: e.target.value })} className={control} />
              )}
            </Field>
            <Field label="Time allowed">
              {({ id }) => (
                <Select id={id} value={String(details.duration)} onChange={(v) => set({ duration: Number(v) })}>
                  {durationOptions.map((m) => (
                    <option key={m} value={m}>
                      {durationLabel(m)}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>

          <div className="flex flex-wrap gap-4 border-t border-line pt-6">
            <Field label="Full marks" hint="The questions must add up to this." className="w-[220px] max-sm:w-full">
              {({ id, describedBy }) => (
                <NumberField
                  id={id}
                  aria-describedby={describedBy}
                  value={details.fullMarks}
                  min={fullMin}
                  max={FULL_MARKS_MAX}
                  onChange={(fullMarks) => set({ fullMarks })}
                  invalidMessage={`Enter full marks from ${fullMin} to ${FULL_MARKS_MAX}.`}
                  className={control}
                />
              )}
            </Field>
            <Field label="Pass mark" hint={`${passPercent}% of full marks.`} className="w-[220px] max-sm:w-full">
              {({ id, describedBy }) => (
                <NumberField
                  id={id}
                  aria-describedby={describedBy}
                  value={details.passMark}
                  min={0}
                  max={details.fullMarks}
                  onChange={(passMark) => set({ passMark })}
                  invalidMessage={`Enter a pass mark from 0 to ${details.fullMarks}.`}
                  className={control}
                />
              )}
            </Field>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
            <span aria-live="polite">
              <StatusBadge status={total === details.fullMarks ? "approved" : "review"}>
                Questions add up to {formatMark(total)} of {formatMark(details.fullMarks)} marks
              </StatusBadge>
            </span>
            <Button href="/teacher/exams/new/" icon={ArrowRight}>
              Next: questions &amp; rubric
            </Button>
          </div>
        </form>

        <section
          aria-labelledby={glanceId}
          className="flex shrink-0 flex-col gap-4 rounded-[12px] bg-surface p-6 ring-1 ring-line ring-inset xl:w-[320px]"
        >
          <h2 id={glanceId} className="text-[15px] leading-5 font-semibold text-ink">
            At a glance
          </h2>
          <ul className="flex flex-col gap-3">
            <GlanceItem icon={Calendar}>{examDateLabel(details.date)}</GlanceItem>
            <GlanceItem icon={Timer}>
              {details.startTime || "No time set"}, {durationLabel(details.duration)}
            </GlanceItem>
            <GlanceItem icon={Users}>
              {details.classLabel}, Section {details.section}
              {students ? ` · ${students} students` : ""}
            </GlanceItem>
            <GlanceItem icon={ListChecks}>
              {draft.questions.length} questions · {formatMark(total)} marks
            </GlanceItem>
            <GlanceItem icon={Flag}>
              Pass mark {formatMark(details.passMark)} of {formatMark(details.fullMarks)} ({passPercent}%)
            </GlanceItem>
          </ul>
          <p className="border-t border-line pt-4 text-xs leading-[17px] text-muted">
            Changes are saved in this browser as you type. Nothing is sent anywhere.
          </p>
        </section>
      </div>
    </div>
  );
}
