import { Check } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { examSetupSteps, stepStates, type StepId } from "@/data/exam";
import { cn } from "@/lib/cn";

interface ExamHeaderProps {
  /** The page the breadcrumb ends on, e.g. "New exam". */
  crumb: string;
  title: string;
  /** Save note and buttons on the right. */
  children?: ReactNode;
}

/** Breadcrumb, the page's h1 and its actions: the top of every exam setup step. */
export function ExamHeader({ crumb, title, children }: ExamHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="flex min-w-0 flex-col gap-0.5">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-[13px] leading-[18px] text-muted">
            <li>
              <Link href="/teacher/exams/" className="link-draw rounded-sm hover:text-ink">
                Exams &amp; rubrics
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{crumb}</li>
          </ol>
        </nav>
        <h1 className="font-display text-[26px] leading-8 text-ink sm:text-[30px] sm:leading-9">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </header>
  );
}

/** "Saved 2 min ago" beside the header buttons. */
export function SavedNote({ children }: { children: ReactNode }) {
  return <p className="text-xs leading-4 text-muted max-sm:w-full">{children}</p>;
}

const DOT = {
  done: "bg-ok-soft text-ok",
  current: "bg-ink text-white",
  todo: "text-muted ring-1 ring-inset ring-line-strong",
} as const;

/** The four steps of setting up an exam, each a link to its screen. */
export function SetupSteps({ current }: { current: StepId }) {
  const states = stepStates(current);
  return (
    <nav aria-label="Exam setup steps" className="rounded-md bg-surface px-[18px] py-3.5 ring-1 ring-inset ring-line">
      <ol className="grid grid-cols-1 gap-1 min-[420px]:grid-cols-2 lg:flex lg:items-center lg:gap-3">
        {examSetupSteps.map((step, i) => {
          const state = states[i];
          return (
            <li key={step.id} className={cn("flex min-w-0 items-center gap-2", i > 0 && "lg:flex-1")}>
              {i > 0 && <span aria-hidden="true" className="mr-1 hidden h-px flex-1 bg-line-strong lg:block" />}
              <Link
                href={step.href}
                aria-current={state === "current" ? "step" : undefined}
                className="group flex min-h-8 items-center gap-2 rounded-sm pr-1 max-md:min-h-11"
              >
                <span
                  aria-hidden="true"
                  className={cn("grid size-6 shrink-0 place-items-center rounded-full text-xs leading-3 font-bold", DOT[state])}
                >
                  {state === "done" ? <Check size={14} strokeWidth={2.4} /> : i + 1}
                </span>
                <span
                  className={cn(
                    "text-[13px] leading-[17px] group-hover:underline group-hover:underline-offset-4",
                    state === "todo" ? "font-medium text-muted group-hover:text-ink" : "font-semibold text-ink",
                  )}
                >
                  {state === "done" && <span className="sr-only">Done: </span>}
                  {step.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
