import { useId } from "react";
import { q3, q3Rubric } from "@/data/demo";
import type { StudentLanguage } from "@/data/student";
import { cn } from "@/lib/cn";
import { digits } from "./format";

const COPY = {
  bn: {
    notBuilt: "অনুশীলনের পাতাটি এই ডেমোতে এখনো তৈরি হয়নি।",
    covers: (count: string, question: string) => `এই অনুশীলনে থাকবে প্রশ্ন ${question}-এর ${count}টি রুব্রিক পয়েন্ট:`,
  },
  en: {
    notBuilt: "The practice page is not built in this demo yet.",
    covers: (count: string, question: string) => `This practice will cover the ${count} rubric points of question ${question}:`,
  },
} as const;

interface PracticeNoteProps {
  id: string;
  lang?: StudentLanguage;
  /** "onBlue" sits inside the blue practice card. */
  tone?: "light" | "onBlue";
}

/** The honest answer to "start practice": what the set covers, since its page does not exist yet. */
export function PracticeNote({ id, lang = "bn", tone = "light" }: PracticeNoteProps) {
  const t = COPY[lang];
  const listLabel = useId();
  const onBlue = tone === "onBlue";
  return (
    <div
      id={id}
      className={cn(
        "w-full rounded-[10px] p-3 text-[13px]/[20px]",
        onBlue ? "bg-white/12 text-white" : "border border-line bg-surface text-ink-2",
      )}
    >
      <p className={cn("font-semibold", !onBlue && "text-ink")}>{t.notBuilt}</p>
      <p id={listLabel} className="mt-1">
        {t.covers(digits(lang, q3Rubric.length), digits(lang, q3.number))}
      </p>
      <ul aria-labelledby={listLabel} className="mt-2 flex flex-col gap-1.5">
        {q3Rubric.map((point) => (
          <li key={point.id} className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className={cn(
                "mt-[3px] grid size-[15px] shrink-0 place-items-center rounded-full text-[10px]/[10px] font-bold",
                onBlue ? "bg-white text-ballpoint" : "border-[1.5px] border-pen text-pen-text",
              )}
            >
              {digits(lang, point.id)}
            </span>
            {lang === "bn" ? point.titleBn : point.title}
          </li>
        ))}
      </ul>
    </div>
  );
}
