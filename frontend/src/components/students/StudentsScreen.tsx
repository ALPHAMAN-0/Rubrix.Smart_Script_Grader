"use client";

import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, ChartColumn, ChevronRight, LifeBuoy, Minus, Search, type LucideIcon } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/Segmented";
import { annualExam, teacher } from "@/data/demo";
import {
  FULL_MARKS,
  ROSTER_FILTERS,
  ROSTER_SORTS,
  annualScore,
  changeSinceLast,
  changeWords,
  filterRoster,
  findStudent,
  needsSupport,
  previousExamName,
  roster,
  rosterCounts,
  sortRoster,
  studentsHref,
  type Direction,
  type RosterFilter,
  type RosterSort,
  type RosterStudent,
} from "@/data/students";
import { cn } from "@/lib/cn";
import { percent } from "@/lib/marks";
import { StudentBadge } from "./StudentBadge";
import { StudentPanel } from "./StudentPanel";

const CHANGE_ICON: Record<Direction, { icon: LucideIcon; tone: string }> = {
  up: { icon: ArrowUpRight, tone: "text-ok" },
  down: { icon: ArrowDownRight, tone: "text-pen" },
  flat: { icon: Minus, tone: "text-muted" },
};

/*
 * A table while the card is wide (60rem and up); narrower, each student becomes a stacked
 * row and the column headers stay for screen readers only.
 */
const ROW = cn(
  "relative flex flex-wrap items-center gap-x-4 gap-y-2 px-5",
  "@min-[60rem]:grid @min-[60rem]:grid-cols-[72px_minmax(180px,1fr)_150px_170px_230px_96px] @min-[60rem]:gap-0",
);
const HEAD = "text-xs leading-4 font-semibold text-muted";

const rowLinkId = (roll: number) => `student-${roll}`;

function RosterRow({
  student,
  selected,
  onOpen,
}: {
  student: RosterStudent;
  selected: boolean;
  onOpen: (e: MouseEvent<HTMLAnchorElement>, student: RosterStudent) => void;
}) {
  const score = annualScore(student);
  const change = changeWords(changeSinceLast(student));
  const { icon: ChangeIcon, tone } = CHANGE_ICON[change.direction];

  return (
    <div
      role="row"
      className={cn(
        ROW,
        "group border-b border-line py-3 transition-colors last:border-b-0 @min-[60rem]:min-h-14 @min-[60rem]:py-2",
        selected ? "bg-sky-soft" : "hover:bg-canvas",
      )}
    >
      <div role="cell" className="order-1 font-mono text-[13px] text-ink-2 @min-[60rem]:order-none">
        <span aria-hidden="true" className="font-ui text-muted @min-[60rem]:hidden">
          Roll{" "}
        </span>
        {String(student.roll).padStart(2, "0")}
      </div>
      <div role="cell" className="flex w-full min-w-0 items-center gap-3 @min-[60rem]:w-auto @min-[60rem]:pr-3">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-sunken text-xs font-semibold text-ink-2">
          {student.initials}
        </span>
        {/* The name is the row's link; its ::after stretches over the whole row. */}
        <Link
          id={rowLinkId(student.roll)}
          href={studentsHref(student.roll)}
          scroll={false}
          onClick={(e) => onOpen(e, student)}
          className="min-w-0 truncate text-sm leading-[19px] font-semibold text-ink after:absolute after:inset-0 after:content-['']"
        >
          {student.name}
        </Link>
        {needsSupport(student) ? <StudentBadge tone="warn" icon={LifeBuoy} label="Needs support" className="relative" /> : null}
      </div>
      <div role="cell" className="order-2 flex items-baseline gap-2 @min-[60rem]:order-none">
        <span className="font-mono text-[13px] leading-[17px] font-medium whitespace-nowrap text-ink">
          {score} / {FULL_MARKS}
        </span>
        <span className="text-xs leading-4 text-muted">{percent(score, FULL_MARKS)}%</span>
      </div>
      <div role="cell" className="order-3 @min-[60rem]:order-none">
        <span className="flex items-center gap-1.5 text-[13px] leading-[17px] whitespace-nowrap text-ink-2">
          <ChangeIcon aria-hidden="true" size={14} className={cn("shrink-0", tone)} />
          {change.words}
        </span>
      </div>
      <div role="cell" className="order-4 @min-[60rem]:order-none">
        <span className="rounded-sm bg-sunken px-2 py-[3px] text-xs leading-4 font-medium whitespace-nowrap text-ink-2">{student.weakestTopic}</span>
      </div>
      <div role="cell" className="ml-auto self-center @max-[60rem]:absolute @max-[60rem]:top-3 @max-[60rem]:right-4 @min-[60rem]:ml-0 @min-[60rem]:text-right">
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex items-center gap-1 rounded-sm px-2.5 py-1.5 text-[13px] leading-[17px] font-semibold text-ink-2 transition-colors group-hover:bg-surface group-hover:ring-1 group-hover:ring-line-strong group-hover:ring-inset",
            selected && "bg-surface ring-1 ring-line-strong ring-inset",
          )}
        >
          View
          <ChevronRight size={14} />
        </span>
      </div>
    </div>
  );
}

interface StudentsScreenProps {
  /** The roll in the address (`?roll=17`); its panel opens. */
  urlRoll?: number | null;
}

/** 12 Students: the Section B roster, with a panel per student. */
export function StudentsScreen({ urlRoll = null }: StudentsScreenProps) {
  const [filter, setFilter] = useState<RosterFilter>("all");
  const [sort, setSort] = useState<RosterSort>("roll");
  const [query, setQuery] = useState("");

  // The open panel follows the address when it changes (Back, a link from another screen),
  // and a click changes both.
  const [roll, setRoll] = useState<number | null>(urlRoll);
  const [seenUrlRoll, setSeenUrlRoll] = useState(urlRoll);
  if (urlRoll !== seenUrlRoll) {
    setSeenUrlRoll(urlRoll);
    setRoll(urlRoll);
  }
  const open = findStudent(roll);

  const shown = sortRoster(filterRoster(roster, filter, query), sort);

  const openStudent = (e: MouseEvent<HTMLAnchorElement>, student: RosterStudent) => {
    // A new tab or window keeps the browser's own behaviour.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setRoll(student.roll);
    window.history.pushState(null, "", studentsHref(student.roll));
  };

  const closeStudent = () => {
    setRoll(null);
    window.history.replaceState(null, "", studentsHref());
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex flex-col gap-0.5">
          <p className="text-[13px] leading-[18px] text-muted">
            {teacher.subject} · {annualExam.classLabel}, Section {annualExam.section} · {roster.length} students
          </p>
          <h1 className="font-display text-[28px] leading-[34px] text-ink md:text-[30px] md:leading-9">Students</h1>
        </div>
        <Button variant="secondary" icon={ChartColumn} href="/teacher/analytics/">
          Class analytics
        </Button>
      </header>

      <section aria-labelledby="roster-title" className="@container overflow-hidden rounded-[12px] border border-line bg-surface">
        <h2 id="roster-title" className="sr-only">
          {`Section B students, ${annualExam.name} out of ${FULL_MARKS}`}
        </h2>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div role="group" aria-label="Show students" className="flex flex-wrap gap-1">
            {ROSTER_FILTERS.map((option) => {
              const active = option.value === filter;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(option.value)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-[5px] text-[13px] leading-[18px] font-semibold whitespace-nowrap transition-colors max-md:min-h-11",
                    active ? "bg-sunken text-ink" : "text-muted hover:bg-canvas hover:text-ink",
                  )}
                >
                  {option.label}{" "}
                  <span className={cn("font-mono text-xs font-normal", active ? "text-ink-2" : "text-muted")}>{rosterCounts[option.value]}</span>
                </button>
              );
            })}
          </div>
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="text-xs leading-4 font-semibold text-muted">
                Sort by
              </span>
              <Segmented label="Sort by" options={ROSTER_SORTS} value={sort} onChange={setSort} />
            </div>
            <label className="flex h-[34px] min-w-0 flex-1 items-center gap-2 max-sm:basis-full rounded-[8px] px-2.5 ring-1 ring-line-strong ring-inset has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky max-md:h-11 sm:w-[240px] sm:flex-none">
              <Search aria-hidden="true" size={14} strokeWidth={2} className="shrink-0 text-muted" />
              <span className="sr-only">Find a student or roll</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Find a student or roll"
                className="min-w-0 flex-1 bg-transparent text-[13px] leading-[17px] text-ink placeholder:text-muted focus-visible:outline-none"
              />
            </label>
          </div>
        </div>

        <div role="table" aria-labelledby="roster-title">
          <div role="rowgroup" className="@max-[60rem]:sr-only">
            <div role="row" className={cn(ROW, "h-9 border-y border-line bg-canvas")}>
              <span role="columnheader" className={HEAD}>
                Roll
              </span>
              <span role="columnheader" className={HEAD}>
                Student
              </span>
              <span role="columnheader" className={HEAD}>
                {annualExam.name}
              </span>
              <span role="columnheader" className={HEAD}>
                Since {previousExamName}
              </span>
              <span role="columnheader" className={HEAD}>
                Weakest topic
              </span>
              <span role="columnheader" className={cn(HEAD, "sr-only")}>
                Details
              </span>
            </div>
          </div>
          <div role="rowgroup" className="border-t border-line @min-[60rem]:border-t-0">
            {shown.map((student) => (
              <RosterRow key={student.roll} student={student} selected={student.roll === open?.roll} onOpen={openStudent} />
            ))}
          </div>
        </div>

        {shown.length === 0 ? (
          <div className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-6">
            <p className="text-sm leading-5 text-ink-2">{`No students match “${query.trim()}”.`}</p>
            <Button variant="ghost" size="sm" onClick={() => setQuery("")}>
              Clear search
            </Button>
          </div>
        ) : null}

        <p aria-live="polite" className="border-t border-line px-5 py-3 text-xs leading-4 text-muted">
          Showing {shown.length} of {roster.length} students
        </p>
      </section>

      {open ? (
        <StudentPanel
          key={open.roll}
          student={open}
          onClose={closeStudent}
          returnFocus={() => document.getElementById(rowLinkId(open.roll))}
        />
      ) : null}
    </div>
  );
}
