import { ArrowRight, Check, Eye } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { annualExam } from "@/data/demo";
import { examSetupSteps, savedNote } from "@/data/exam";
import { cn } from "@/lib/cn";

export function ExamHeader() {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-[13px] leading-[18px] text-muted">Exams &amp; rubrics / New exam</p>
        <h1 className="font-display text-[26px] leading-8 text-ink sm:text-[30px] sm:leading-9">
          {annualExam.name} · {annualExam.subject}, {annualExam.classLabel}
        </h1>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <p className="text-xs leading-4 text-muted max-sm:w-full">{savedNote}</p>
        <Button href="/student/" variant="secondary" icon={Eye}>
          Preview as student
        </Button>
        <Button href="/teacher/upload/" icon={ArrowRight}>
          Next: upload scripts
        </Button>
      </div>
    </header>
  );
}

const DOT = {
  done: "bg-ok-soft text-ok",
  current: "bg-ink text-white",
  todo: "text-muted ring-1 ring-inset ring-line-strong",
} as const;

/** The four steps of setting up an exam; this screen is step 2. */
export function SetupSteps() {
  return (
    <nav aria-label="Exam setup steps" className="rounded-md bg-surface px-[18px] py-3.5 ring-1 ring-inset ring-line">
      <ol className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:flex lg:items-center">
        {examSetupSteps.map((step, i) => (
          <li
            key={step.label}
            aria-current={step.state === "current" ? "step" : undefined}
            className={cn("flex min-w-0 items-center gap-2", i > 0 && "lg:flex-1")}
          >
            {i > 0 && <span aria-hidden="true" className="mr-1 hidden h-px flex-1 bg-line-strong lg:block" />}
            <span
              aria-hidden="true"
              className={cn("grid size-6 shrink-0 place-items-center rounded-full text-xs leading-3 font-bold", DOT[step.state])}
            >
              {step.state === "done" ? <Check size={14} strokeWidth={2.4} /> : i + 1}
            </span>
            <span className={cn("text-[13px] leading-[17px]", step.state === "todo" ? "font-medium text-muted" : "font-semibold text-ink")}>
              {step.state === "done" && <span className="sr-only">Done: </span>}
              {step.label}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
