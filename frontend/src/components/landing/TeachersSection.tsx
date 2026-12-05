import { RubricReviewCard } from "@/components/rubric/RubricReviewCard";
import { landing, type Lang } from "@/data/landing";
import { cn } from "@/lib/cn";
import { CheckList, Eyebrow, Section, SectionBody, SectionHeading, WRAP } from "./Section";

export function TeachersSection({ lang = "en" }: { lang?: Lang }) {
  const t = landing[lang].teachers;
  return (
    <Section id="teachers" labelledBy="teachers-title" className="bg-sky-soft">
      <div className={cn(WRAP, "flex flex-col gap-12 lg:flex-row lg:items-center lg:gap-12 xl:gap-20")}>
        <div className="flex flex-col gap-4 lg:w-[400px] lg:shrink-0 xl:w-[480px]">
          <Eyebrow tone="ballpoint">{t.eyebrow}</Eyebrow>
          <SectionHeading id="teachers-title">{t.heading}</SectionHeading>
          <SectionBody>{t.body}</SectionBody>
          <CheckList items={t.points} />
        </div>

        {/* The real rubric card from the review screen: try the steppers. It speaks the page's language. */}
        <div
          className="flex min-w-0 flex-1 justify-center rounded-[24px] bg-ballpoint p-6 max-sm:-mx-5 max-sm:rounded-none max-sm:px-0 max-sm:py-4 sm:p-10"
        >
          <RubricReviewCard lang={lang} className="w-full max-w-[440px] overflow-hidden rounded-[16px] pb-2 shadow-float ring-1 ring-line ring-inset max-sm:rounded-none" />
        </div>
      </div>
    </Section>
  );
}
