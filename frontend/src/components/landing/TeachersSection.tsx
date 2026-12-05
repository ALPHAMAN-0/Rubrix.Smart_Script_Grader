import { RubricReviewCard } from "@/components/rubric/RubricReviewCard";
import { teacherPoints } from "@/data/landing";
import { cn } from "@/lib/cn";
import { CheckList, Eyebrow, Section, SectionBody, SectionHeading, WRAP } from "./Section";

export function TeachersSection() {
  return (
    <Section id="teachers" labelledBy="teachers-title" className="bg-sky-soft">
      <div className={cn(WRAP, "flex flex-col gap-12 lg:flex-row lg:items-center lg:gap-12 xl:gap-20")}>
        <div className="flex flex-col gap-4 lg:w-[400px] lg:shrink-0 xl:w-[480px]">
          <Eyebrow tone="ballpoint">For teachers</Eyebrow>
          <SectionHeading id="teachers-title">You have the last word on every mark</SectionHeading>
          <SectionBody>
            Rubrix suggests, you decide. Each suggestion shows its working, so checking a script is quick and changing a mark
            takes one tap.
          </SectionBody>
          <CheckList items={teacherPoints} />
        </div>

        {/* The real rubric card from the review screen: try the steppers. */}
        <div className="flex min-w-0 flex-1 justify-center rounded-[24px] bg-ballpoint p-6 max-sm:-mx-5 max-sm:rounded-none max-sm:px-0 max-sm:py-4 sm:p-10">
          <RubricReviewCard className="w-full max-w-[440px] overflow-hidden rounded-[16px] pb-2 shadow-float ring-1 ring-line ring-inset max-sm:rounded-none" />
        </div>
      </div>
    </Section>
  );
}
