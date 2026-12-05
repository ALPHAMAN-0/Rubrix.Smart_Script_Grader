import { Hourglass, MessageSquareOff, Scale } from "lucide-react";
import { problems } from "@/data/landing";
import { cn } from "@/lib/cn";
import { Eyebrow, Section, SectionBody, SectionHeading, WRAP } from "./Section";
import { ICON } from "./tones";

const ICONS = [Hourglass, Scale, MessageSquareOff];

/** Large numbers on sun-soft: red and amber pass 3:1, bright teal does not, so 03 uses its text tone. */
const NUMBER_TONE = ["text-pen", "text-warn", "text-teal-text"];

export function ProblemSection() {
  return (
    <Section labelledBy="problem-title" className="bg-sun-soft">
      <div className={cn(WRAP, "flex flex-col gap-10 lg:flex-row lg:gap-12 xl:gap-20")}>
        <div className="flex flex-col gap-4 lg:w-[360px] lg:shrink-0 xl:w-[440px]">
          <Eyebrow tone="pen">The problem</Eyebrow>
          <SectionHeading id="problem-title">After every exam, a stack of scripts and a score with no reasons.</SectionHeading>
          <SectionBody>
            Marking is still done almost entirely by hand. It takes teachers days, marks drift between examiners, and students
            rarely find out where their marks went.
          </SectionBody>
        </div>

        <ol className="min-w-0 flex-1 border-t border-sun">
          {problems.map((problem, i) => {
            const Icon = ICONS[i];
            return (
              <li key={problem.number} className="flex gap-4 border-b border-sun py-7 md:gap-6">
                <span aria-hidden="true" className={cn("w-10 shrink-0 font-display text-[28px] leading-[34px] md:w-12", NUMBER_TONE[i])}>
                  {problem.number}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <h3 className="text-[19px] leading-7 font-semibold text-ink md:text-[21px]">{problem.title}</h3>
                  <p className="text-base leading-[26px] text-ink-2">{problem.detail}</p>
                </div>
                <Icon aria-hidden="true" size={24} className={cn("shrink-0", ICON[problem.tone])} />
              </li>
            );
          })}
        </ol>
      </div>
    </Section>
  );
}
