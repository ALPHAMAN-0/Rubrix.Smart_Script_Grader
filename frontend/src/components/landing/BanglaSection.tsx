import { ArrowDown, ArrowRight, Check, Eye } from "lucide-react";
import { Q3_LINES } from "@/components/script/ScriptSheet";
import { nusrat, q3 } from "@/data/demo";
import { banglaPoints } from "@/data/landing";
import { cn } from "@/lib/cn";
import { CheckList, Eyebrow, Section, SectionBody, SectionHeading, WRAP } from "./Section";

/** Page 2, line 2 of Nusrat's answer, and the formula line from her next answer. */
const LINE_NUMBER = 2;
const writtenLine = Q3_LINES[LINE_NUMBER - 1].text;
const formulaLine = Q3_LINES.find((line) => line.text.startsWith("p = mv"))!.text;

function OcrCard() {
  const { word, confidence } = q3.doubtfulWord;
  const [before, after] = writtenLine.split(word);

  return (
    <div className="overflow-hidden rounded-[16px] bg-surface shadow-[0_12px_32px_#15171c14] ring-1 ring-line ring-inset">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-line bg-canvas px-5 py-3.5">
        <p className="text-[13px] font-semibold text-ink-2">What the student wrote</p>
        <p className="text-xs text-muted">
          {nusrat.name} · Page 2, line {LINE_NUMBER}
        </p>
      </div>
      <div className="px-6 pt-[18px] pb-2.5">
        <p lang="bn" className="border-b border-rule pb-1 font-hand-bn text-[17px] leading-[27px] text-ballpoint sm:text-[19px]">
          {writtenLine}
        </p>
      </div>
      <p className="flex items-center gap-2 border-t border-line px-6 py-2.5 text-[13px] font-semibold text-ink-2">
        <ArrowDown aria-hidden="true" size={14} className="text-muted" />
        What Rubrix read
      </p>
      <p lang="bn" className="px-6 pb-3.5 text-[17px] leading-[30px] text-ink sm:text-lg">
        {before.trim()}{" "}
        <mark className="rounded-[3px] border-b-2 border-dashed border-warn bg-warn-soft px-[3px] text-ink">{word}</mark>{" "}
        {after.trim()}
      </p>
      <p className="flex items-center gap-2.5 bg-warn-soft px-6 py-3 text-[13px] leading-[19px] font-semibold text-warn-text">
        <Eye aria-hidden="true" size={16} className="shrink-0 text-warn" />
        <span>
          Check one word: “<span lang="bn">{word}</span>” is {confidence}% sure, so you see it first.
        </span>
      </p>
    </div>
  );
}

function FormulaCard() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[16px] bg-surface px-5 py-4 ring-1 ring-line ring-inset">
      <p lang="bn" className="font-hand-bn text-[19px] leading-[27px] whitespace-nowrap text-ballpoint">
        <span className="sr-only">Written: </span>
        {formulaLine}
      </p>
      <ArrowRight aria-hidden="true" size={16} className="text-muted" />
      <p lang="bn" className="flex-1 text-base leading-6 whitespace-nowrap text-ink">
        <span className="sr-only">Read as: </span>
        {formulaLine}
      </p>
      <p className="inline-flex items-center gap-[5px] rounded-full bg-ok-soft py-[3px] pr-[9px] pl-[7px] text-xs leading-4 font-semibold text-ok-text">
        <Check aria-hidden="true" size={13} />
        Mixed script kept
      </p>
    </div>
  );
}

export function BanglaSection() {
  return (
    <Section id="bangla" labelledBy="bangla-title" className="bg-teal-soft">
      {/* Copy first for reading order; the cards sit on the left from lg up, as in the design. */}
      <div className={cn(WRAP, "flex flex-col gap-12 lg:flex-row-reverse lg:items-center lg:gap-12 xl:gap-20")}>
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <Eyebrow tone="teal">Built for Bangla</Eyebrow>
          <SectionHeading id="bangla-title">Reads Bangla the way students write it</SectionHeading>
          <SectionBody>
            Answers in Bangladeshi classrooms mix Bangla, English and formulas on the same line. Rubrix is built around that, not
            adapted to it.
          </SectionBody>
          <CheckList items={banglaPoints} />
        </div>

        <div className="flex flex-col gap-4 lg:w-[460px] lg:shrink-0 xl:w-[580px]">
          <OcrCard />
          <FormulaCard />
        </div>
      </div>
    </Section>
  );
}
