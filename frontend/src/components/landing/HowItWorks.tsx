import { Camera, ListChecks, PenLine, ScanLine, ScanText, ShieldCheck, UserCheck } from "lucide-react";
import { REVIEW_GATE, steps } from "@/data/landing";
import { cn } from "@/lib/cn";
import { Eyebrow, Section, SectionBody, SectionHeading, WRAP } from "./Section";
import { FILL, ON_FILL, TEXT } from "./tones";

const ICONS = [ListChecks, Camera, ScanLine, ScanText, PenLine, UserCheck];

export function HowItWorks() {
  return (
    <Section id="how" labelledBy="how-title" className="bg-surface">
      <div className={cn(WRAP, "flex flex-col gap-10 md:gap-14")}>
        <div className="flex max-w-[640px] flex-col gap-4">
          <Eyebrow tone="ballpoint">How it works</Eyebrow>
          <SectionHeading id="how-title">From a pile of scripts to feedback for every student</SectionHeading>
          <SectionBody>Rubrix does the reading and the first pass of marking. You stay in charge of the marks.</SectionBody>
        </div>

        {/* A row of six on wide screens, a vertical list joined by the same coloured lines below lg. */}
        <ol className="flex flex-col lg:flex-row">
          {steps.map((step, i) => {
            const Icon = ICONS[i];
            const next = steps[i + 1];
            return (
              <li key={step.title} className="flex gap-4 lg:min-w-0 lg:flex-1 lg:flex-col">
                <div aria-hidden="true" className="flex flex-col items-center lg:flex-row">
                  <span className={cn("grid size-12 shrink-0 place-items-center rounded-[12px]", FILL[step.tone], ON_FILL[step.tone])}>
                    <Icon size={22} />
                  </span>
                  {next && <span className={cn("min-h-6 w-px flex-1 lg:h-px lg:min-h-0 lg:w-auto", FILL[next.tone])} />}
                </div>
                <div className={cn("flex min-w-0 flex-col gap-1.5 pt-1 lg:pt-0 lg:pr-6", next && "pb-8 lg:pb-0")}>
                  <p className={cn("text-xs leading-[17px] font-semibold", TEXT[step.tone])}>Step {i + 1}</p>
                  <h3 className="text-[17px] leading-[23px] font-semibold text-ink">{step.title}</h3>
                  <p className="text-sm leading-[22px] text-ink-2">{step.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <p className="flex items-center gap-3.5 rounded-[12px] bg-teal-soft px-[22px] py-[18px] text-base leading-6 font-medium text-ink">
          <ShieldCheck aria-hidden="true" size={22} className="shrink-0 text-teal" />
          <span className="min-w-0 flex-1">{REVIEW_GATE}</span>
        </p>
      </div>
    </Section>
  );
}
