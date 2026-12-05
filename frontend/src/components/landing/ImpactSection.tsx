import { CheckCheck, MessageSquareText, Timer, TrendingUp, type LucideIcon } from "lucide-react";
import { measures, sdgTargets } from "@/data/landing";
import { cn } from "@/lib/cn";
import { Eyebrow, Section, SectionBody, SectionHeading, WRAP } from "./Section";
import { BORDER, ICON, SOFT, TEXT } from "./tones";

const MEASURE_ICONS: Record<(typeof measures)[number]["icon"], LucideIcon> = {
  timer: Timer,
  "check-check": CheckCheck,
  "message-square-text": MessageSquareText,
  "trending-up": TrendingUp,
};

export function ImpactSection() {
  return (
    <Section id="impact" labelledBy="impact-title" className="bg-surface">
      <div className={cn(WRAP, "flex flex-col gap-12")}>
        <div className="flex max-w-[720px] flex-col gap-4">
          <Eyebrow tone="ok">Why it matters</Eyebrow>
          <SectionHeading id="impact-title">Better feedback for students, more time for teachers</SectionHeading>
          <SectionBody>Rubrix supports SDG 4, Quality Education, through targets 4.1 and 4.c.</SectionBody>
        </div>

        <ul className="grid gap-6 md:grid-cols-2">
          {sdgTargets.map((target) => (
            <li key={target.tag} className={cn("flex flex-col gap-3 rounded-[16px] p-6 md:p-7", SOFT[target.tone])}>
              <h3 className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className={cn("font-mono text-[13px] font-semibold", TEXT[target.tone])}>{target.tag}</span>{" "}
                <span className="text-xl leading-[27px] font-semibold text-ink">{target.title}</span>
              </h3>
              <p className="text-base leading-[26px] text-ink-2">{target.detail}</p>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-5">
          <h3 id="measures-title" className="text-lg leading-[25px] font-semibold text-ink">
            How we will measure it
          </h3>
          <ul aria-labelledby="measures-title" className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {measures.map((measure) => {
              const Icon = MEASURE_ICONS[measure.icon];
              return (
                <li key={measure.icon} className={cn("flex flex-col gap-3 border-t-2 pt-5", BORDER[measure.tone])}>
                  <Icon aria-hidden="true" size={22} className={ICON[measure.tone]} />
                  <p className="text-[15px] leading-[23px] text-ink">{measure.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Section>
  );
}
