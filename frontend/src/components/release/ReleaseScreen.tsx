"use client";

import { CircleAlert, CircleCheck, ClipboardCheck, Eye, Info, ListChecks, Send, Undo2, type LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ExamHeader, SetupSteps } from "@/components/exam/ExamHeader";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PRACTICE_SETS_HREF } from "@/data/analytics";
import { dashboardCounts } from "@/data/dashboard";
import { annualExam } from "@/data/demo";
import { percent } from "@/lib/marks";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";
import { markedScripts, practiceReady, readRelease, releasedWhen } from "./release";

const card = "rounded-[12px] bg-surface ring-1 ring-line ring-inset";
const SCRIPTS = annualExam.scripts;

type Choice = "now" | "wait";

function Stat({ label, value, note, dot }: { label: string; value: number; note: string; dot: string }) {
  return (
    <li className={cn(card, "flex min-w-0 flex-col gap-1 p-5")}>
      <span className="flex items-center gap-2 text-[13px] leading-[17px] font-semibold text-ink-2">
        <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", dot)} />
        {label}
      </span>
      <span className="font-display text-[34px] leading-10 text-ink tabular-nums">{value}</span>
      <span className="text-xs leading-4 text-muted">{note}</span>
    </li>
  );
}

interface CheckProps {
  title: string;
  done: boolean;
  badge: string;
  link?: { label: string; href: string; icon: LucideIcon };
  children: ReactNode;
}

function Check({ title, done, badge, link, children }: CheckProps) {
  const titleId = useId();
  const Icon = done ? CircleCheck : CircleAlert;
  return (
    <li aria-labelledby={titleId} className="flex gap-3.5 border-b border-line px-5 py-4 last:border-b-0 sm:px-6">
      <span
        aria-hidden="true"
        className={cn("grid size-7 shrink-0 place-items-center rounded-full", done ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn")}
      >
        <Icon size={16} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p id={titleId} className="text-sm leading-5 font-semibold text-ink">
            {title}
          </p>
          <StatusBadge status={done ? "approved" : "review"}>{badge}</StatusBadge>
        </div>
        <p className="text-[13px] leading-[19px] text-ink-2">
          <span className="sr-only">{done ? "Done: " : "Still open: "}</span>
          {children}
        </p>
        {link && (
          <Button href={link.href} variant="ghost" size="sm" icon={link.icon} className="-ml-3">
            {link.label}
          </Button>
        )}
      </div>
    </li>
  );
}

function Option({ value, choice, title, children, onChoose }: { value: Choice; choice: Choice; title: string; children: ReactNode; onChoose: (c: Choice) => void }) {
  const on = value === choice;
  return (
    <label
      className={cn(
        "flex cursor-pointer gap-3 rounded-md p-3.5 transition-colors",
        on ? "bg-canvas ring-[1.5px] ring-ink ring-inset" : "bg-surface ring-1 ring-line-strong ring-inset hover:bg-canvas",
      )}
    >
      <input
        type="radio"
        name="release-when"
        value={value}
        checked={on}
        onChange={() => onChoose(value)}
        className="mt-px size-[18px] shrink-0 cursor-pointer appearance-none rounded-full border-[1.5px] border-line-strong bg-surface checked:border-[5px] checked:border-ink"
      />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm leading-5 font-semibold text-ink">{title}</span>
        <span className="text-xs leading-[17px] text-ink-2">{children}</span>
      </span>
    </label>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <p className="flex gap-2 text-xs leading-[17px] text-muted">
      <Info aria-hidden="true" size={14} className="mt-px shrink-0" />
      <span>{children}</span>
    </p>
  );
}

/** 03c Review & Release: what is ready, and releasing results to students (in this browser only). */
export function ReleaseScreen() {
  const [review] = useStore<unknown>(STORE_KEYS.review, null);
  const [storedRelease, setRelease, undoRelease] = useStore<unknown>(STORE_KEYS.release, null);
  const [practice] = useStore<unknown>(STORE_KEYS.practiceSets, null);
  const [choice, setChoice] = useState<Choice>("now");
  const [focusOn, setFocusOn] = useState<"released" | "release" | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const releaseCardId = useId();
  const buttonId = useId();
  const blockedId = useId();

  const { approved, left } = dashboardCounts(review, storedRelease);
  const release = readRelease(storedRelease);
  const sets = practiceReady(practice);
  const count = choice === "now" ? approved : SCRIPTS;
  const blocked = choice === "wait" && left > 0;

  // Focus follows the card that replaces the one the teacher acted on.
  useEffect(() => {
    if (focusOn === "released") headingRef.current?.focus();
    if (focusOn === "release") document.getElementById(buttonId)?.focus();
  }, [focusOn, release.released, buttonId]);

  const doRelease = () => {
    setRelease({ released: true, releasedAt: new Date().toISOString(), count });
    setFocusOn("released");
  };
  const doUndo = () => {
    undoRelease();
    setFocusOn("release");
  };

  const releasedCount = release.count ?? approved;
  const sinceRelease = approved - releasedCount;

  return (
    <div className="flex flex-col gap-[22px]">
      <ExamHeader crumb={`${annualExam.name}, Section ${annualExam.section}`} title="Review & release">
        <Button href="/teacher/review/" variant="secondary" icon={ClipboardCheck}>
          Continue review
        </Button>
      </ExamHeader>

      <SetupSteps current="release" />

      <ul aria-label="Section B scripts" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="scripts uploaded" value={SCRIPTS} note={`Section ${annualExam.section}, every student`} dot="bg-sky" />
        <Stat label="marked by Rubrix" value={markedScripts} note={`${SCRIPTS - markedScripts} still being marked`} dot="bg-berry" />
        <Stat label="approved by you" value={approved} note={`${percent(approved, SCRIPTS)}% of the class`} dot="bg-pen" />
        <Stat label="still to approve" value={left} note="Waiting in Review" dot="bg-warn" />
      </ul>

      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <section aria-labelledby={`${releaseCardId}-check`} className={cn(card, "min-w-0 flex-1")}>
          <div className="flex flex-col gap-0.5 border-b border-line px-5 pt-5 pb-4 sm:px-6">
            <h2 id={`${releaseCardId}-check`} className="font-display text-[22px] leading-7 text-ink">
              Before you release
            </h2>
            <p className="text-[13px] leading-[18px] text-muted">Rubrix keeps this list up to date. You can still release with items open.</p>
          </div>
          <ul>
            <Check
              title="All scripts approved"
              done={left === 0}
              badge={left === 0 ? "Done" : `${left} left`}
              link={{ label: "Open review", href: "/teacher/review/", icon: ClipboardCheck }}
            >
              {left === 0
                ? `All ${SCRIPTS} scripts are approved.`
                : `${approved} of ${SCRIPTS} approved. ${left} are waiting for you in Review.`}
            </Check>
            <Check title="Feedback drafted" done={markedScripts === SCRIPTS} badge={`${markedScripts} of ${SCRIPTS}`}>
              Rubrix drafted feedback for the {markedScripts} scripts it marked.
              {markedScripts < SCRIPTS && ` ${SCRIPTS - markedScripts} scripts are still being marked.`}
            </Check>
            <Check
              title="Practice sets ready"
              done={sets.ready === sets.total}
              badge={sets.ready === sets.total ? "Ready" : sets.ready === 0 ? "Not checked" : `${sets.ready} of ${sets.total}`}
              link={{ label: "Check practice sets", href: PRACTICE_SETS_HREF, icon: ListChecks }}
            >
              {sets.ready === sets.total
                ? `All ${sets.total} practice sets are approved.`
                : sets.ready === 0
                  ? `${sets.total} practice sets drafted from the marks lost. You have not checked them yet.`
                  : `${sets.ready} of ${sets.total} practice sets approved. ${sets.total - sets.ready} still to check.`}
            </Check>
          </ul>
        </section>

        {release.released ? (
          <section
            aria-labelledby={releaseCardId}
            className="flex shrink-0 flex-col gap-4 rounded-[12px] bg-surface p-6 ring-[1.5px] ring-ok ring-inset xl:w-[440px]"
          >
            <div className="flex gap-3">
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-ok-soft text-ok">
                <CircleCheck size={20} />
              </span>
              <div className="flex min-w-0 flex-col gap-1">
                <h2 id={releaseCardId} ref={headingRef} tabIndex={-1} className="font-display text-[22px] leading-7 text-ink">
                  Results released to {releasedCount} students
                </h2>
                <p className="text-[13px] leading-[18px] font-semibold text-ink-2">{releasedWhen(release.releasedAt)}</p>
              </div>
            </div>
            <p className="text-[13px] leading-[19px] text-ink-2">
              {releasedCount >= SCRIPTS
                ? "Every student can see their marks, the reason for every mark and their feedback now."
                : `They can see their marks, the reason for every mark and their feedback now. The other ${SCRIPTS - releasedCount} stay hidden until you approve them and release again.`}
            </p>
            {sinceRelease > 0 && (
              <p className="rounded-sm bg-warn-soft px-3 py-2 text-xs leading-4 text-warn-text">
                {sinceRelease} more {sinceRelease === 1 ? "script" : "scripts"} approved since. Undo and release again to include{" "}
                {sinceRelease === 1 ? "it" : "them"}.
              </p>
            )}
            <div className="flex flex-wrap gap-2.5">
              <Button href="/student/" icon={Eye}>
                See what Nusrat sees
              </Button>
              <Button variant="secondary" icon={Undo2} onClick={doUndo}>
                Undo release
              </Button>
            </div>
            <Note>Nothing was sent: this demo keeps the release in this browser. Undo hides the results again.</Note>
          </section>
        ) : (
          <section aria-labelledby={releaseCardId} className={cn(card, "flex shrink-0 flex-col gap-4 p-6 xl:w-[440px]")}>
            <div className="flex flex-col gap-0.5">
              <h2 id={releaseCardId} className="font-display text-[22px] leading-7 text-ink">
                Release results
              </h2>
              <p className="text-[13px] leading-[18px] text-muted">
                Students see their marks, the reason for every mark and their feedback.
              </p>
            </div>
            <fieldset className="flex flex-col gap-2.5">
              <legend className="sr-only">When to release</legend>
              <Option value="now" choice={choice} title="Release approved scripts now" onChoose={setChoice}>
                {approved} students see their results today. The other {left} stay hidden until you release again.
              </Option>
              <Option value="wait" choice={choice} title={`Wait until all ${SCRIPTS} are approved`} onChoose={setChoice}>
                Everyone gets results on the same day.{left > 0 && ` Approve ${left} more scripts first.`}
              </Option>
            </fieldset>
            <Button id={buttonId} icon={Send} disabled={blocked} aria-describedby={blocked ? blockedId : undefined} onClick={doRelease} className="w-full">
              Release results to {count} students
            </Button>
            {blocked && (
              <p id={blockedId} className="-mt-1 text-xs leading-4 text-warn-text">
                Approve the other {left} scripts first, or release the approved ones now.
              </p>
            )}
            <Note>This demo sends nothing: results appear on the student screens in this browser only.</Note>
          </section>
        )}
      </div>
    </div>
  );
}
