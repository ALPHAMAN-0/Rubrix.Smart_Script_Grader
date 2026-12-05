"use client";

import { ArrowDownRight, ArrowUpRight, FileText, ListChecks, Minus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { annualExam, supportStudents } from "@/data/demo";
import { defaultCompare, practiceSetNote } from "@/data/analytics";
import { cn } from "@/lib/cn";
import { changeSince, rollLabel, type Direction } from "./format";

const CHANGE_ICON: Record<Direction, { icon: typeof Minus; tone: string }> = {
  up: { icon: ArrowUpRight, tone: "text-ok" },
  down: { icon: ArrowDownRight, tone: "text-pen" },
  flat: { icon: Minus, tone: "text-muted" },
};

// Below 1280px the table reflows: each student becomes a small card and the cells that need it
// carry their column name (data-label). Explicit roles keep the table semantics when display changes.
const CELL = "px-2 align-middle max-xl:block max-xl:p-0";
const LABELLED =
  "max-xl:col-span-2 max-xl:grid max-xl:grid-cols-[128px_minmax(0,1fr)] max-xl:items-center max-xl:gap-3 max-xl:before:text-xs max-xl:before:leading-4 max-xl:before:font-ui max-xl:before:font-semibold max-xl:before:text-muted max-xl:before:content-[attr(data-label)]";

/** The students who scored below half, with what they lost marks on. Anchor: #support. */
export function SupportTable() {
  const [noteOpen, setNoteOpen] = useState(false);
  const headingId = "support-title";
  const since = `Since ${defaultCompare}`;

  return (
    <section
      id="support"
      aria-labelledby={headingId}
      className="scroll-mt-20 overflow-hidden rounded-[12px] bg-surface ring-1 ring-line ring-inset"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-5 sm:px-6">
        <div className="flex min-w-[min(100%,280px)] flex-1 flex-col gap-0.5">
          <h2 id={headingId} className="text-base leading-[21px] font-semibold text-ink">
            Students who need support
          </h2>
          <p className="max-w-[760px] text-xs leading-[17px] text-muted">
            They scored below half in the {annualExam.name}. Rubrix drafts a practice set from the rubric points each student lost, and you
            check it before it goes out.
          </p>
        </div>
        <Button
          variant="secondary"
          icon={ListChecks}
          aria-expanded={noteOpen}
          aria-controls="practice-set-note"
          onClick={() => setNoteOpen(!noteOpen)}
        >
          Check {supportStudents.length} practice sets
        </Button>
        <p id="practice-set-note" hidden={!noteOpen} className="w-full rounded-sm bg-canvas px-3 py-2 text-xs leading-4 text-ink-2">
          {practiceSetNote}
        </p>
      </div>

      <table role="table" aria-labelledby={headingId} className="w-full border-collapse text-left max-xl:block">
        <thead role="rowgroup" className="bg-canvas max-xl:sr-only">
          <tr role="row" className="h-[35px] border-y border-line text-xs leading-4 font-semibold text-muted">
            <th role="columnheader" scope="col" className="pr-2 pl-6 font-semibold">
              Student
            </th>
            <th role="columnheader" scope="col" className="w-[126px] px-2 font-semibold">
              Score
            </th>
            <th role="columnheader" scope="col" className="w-[346px] px-2 font-semibold">
              Lost most marks on
            </th>
            <th role="columnheader" scope="col" className="w-[196px] px-2 font-semibold">
              {since}
            </th>
            <th role="columnheader" scope="col" className="w-[182px] pr-6 pl-2 text-right font-semibold">
              Next step
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup" className="max-xl:block">
          {supportStudents.map((student) => {
            const change = changeSince(student.change);
            const { icon: Icon, tone } = CHANGE_ICON[change.direction];
            return (
              <tr
                key={student.roll}
                role="row"
                className="border-b border-line last:border-b-0 max-xl:grid max-xl:grid-cols-[minmax(0,1fr)_auto] max-xl:gap-x-4 max-xl:gap-y-2.5 max-xl:px-5 max-xl:py-4 sm:max-xl:px-6 xl:h-[61.5px]"
              >
                <td role="cell" className={cn(CELL, "py-3 pl-6 max-xl:py-0")}>
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="grid size-8 shrink-0 place-items-center rounded-full bg-sunken text-xs font-semibold text-ink-2"
                    >
                      {student.initials}
                    </span>
                    <div className="flex min-w-0 flex-col">
                      <span className="text-sm leading-[19px] font-semibold text-ink">{student.name}</span>
                      <span className="text-xs leading-4 text-muted">{rollLabel(student.roll)}</span>
                    </div>
                  </div>
                </td>
                <td
                  role="cell"
                  data-label="Score"
                  className={cn(CELL, LABELLED, "font-mono text-[13px] leading-[17px] font-medium whitespace-nowrap text-ink")}
                >
                  {student.score} / {annualExam.fullMarks}
                </td>
                <td role="cell" data-label="Lost most marks on" className={cn(CELL, LABELLED)}>
                  <ul className="flex flex-wrap gap-1.5">
                    {student.topics.map((topic) => (
                      <li
                        key={topic}
                        className="rounded-sm bg-sunken px-2 py-[3px] text-xs leading-4 font-medium whitespace-nowrap text-ink-2"
                      >
                        {topic}
                      </li>
                    ))}
                  </ul>
                </td>
                <td role="cell" data-label={since} className={cn(CELL, LABELLED)}>
                  <span className="flex items-center gap-1.5 text-[13px] leading-[17px] whitespace-nowrap text-ink-2">
                    <Icon aria-hidden="true" size={14} className={cn("shrink-0", tone)} />
                    {change.words}
                  </span>
                </td>
                <td role="cell" className={cn(CELL, "pr-6 text-right max-xl:col-start-2 max-xl:row-start-1 max-xl:self-center")}>
                  <Button
                    href="/teacher/review/"
                    variant="ghost"
                    icon={FileText}
                    aria-label={`Open script for ${student.name}`}
                    className="max-xl:-mr-3"
                  >
                    Open script
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
