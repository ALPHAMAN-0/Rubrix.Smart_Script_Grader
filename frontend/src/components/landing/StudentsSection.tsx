import { FeedbackScreen } from "@/components/student/FeedbackScreen";
import { ResultScreen } from "@/components/student/ResultScreen";
import { nusrat, q3 } from "@/data/demo";
import { studentPoints } from "@/data/landing";
import { cn } from "@/lib/cn";
import { PhoneFrame } from "./PhoneFrame";
import { CheckList, Eyebrow, Section, SectionBody, SectionHeading, WRAP } from "./Section";

export function StudentsSection() {
  return (
    <Section id="students" labelledBy="students-title" className="overflow-hidden bg-berry-soft">
      <div className={cn(WRAP, "flex flex-col gap-12 xl:flex-row xl:items-center xl:gap-20")}>
        <div className="flex max-w-[640px] flex-col gap-4 xl:w-[440px] xl:shrink-0">
          <Eyebrow tone="berry">For students</Eyebrow>
          <SectionHeading id="students-title">Students see where their marks went</SectionHeading>
          <SectionBody>
            Results arrive in Bangla first, with marks for every question and feedback their teacher has approved.
          </SectionBody>
          <CheckList items={studentPoints} />
        </div>

        {/* Two phones, the second set lower, as in the design; they stack on narrow screens. */}
        <div className="flex flex-col items-center gap-8 md:relative md:mx-auto md:block md:h-[740px] md:w-[680px] md:shrink-0 xl:mx-0">
          <PhoneFrame label={`Phone showing ${nusrat.name}'s result in Bangla`} className="md:absolute md:top-0 md:left-5">
            <ResultScreen embedded />
          </PhoneFrame>
          <PhoneFrame
            label={`Phone showing ${nusrat.name}'s feedback on question ${q3.number}`}
            className="md:absolute md:top-[72px] md:left-[356px]"
          >
            <FeedbackScreen embedded />
          </PhoneFrame>
        </div>
      </div>
    </Section>
  );
}
