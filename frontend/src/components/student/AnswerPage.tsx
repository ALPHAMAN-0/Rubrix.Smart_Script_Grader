"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { ScriptSheet, type PageNumber } from "@/components/script/ScriptSheet";
import type { StudentLanguage } from "@/data/student";
import { digits } from "./format";

/*
 * The student view leaves out the teacher's "Rubrix is not sure of this word"
 * hint (the dashed underline and "?" dot), as the design does.
 */

const COPY = {
  bn: {
    figure: (q: string, p: string) => `তোমার উত্তর, প্রশ্ন ${q}, পৃষ্ঠা ${p}`,
    enlarge: (p: string) => `তোমার উত্তরের পৃষ্ঠা ${p} বড় করে দেখো`,
    title: (p: string) => `তোমার উত্তর · পৃষ্ঠা ${p}`,
    close: "বন্ধ করো",
  },
  en: {
    figure: (q: string, p: string) => `Your answer to question ${q}, page ${p}`,
    enlarge: (p: string) => `See page ${p} of your answer larger`,
    title: (p: string) => `Your answer · page ${p}`,
    close: "Close",
  },
} as const;

interface AnswerPageProps {
  question: number;
  page: PageNumber;
  lang?: StudentLanguage;
}

/**
 * One page of Nusrat's answer, cropped to the question; a tap opens the whole
 * page in a modal dialog, with the other answers on it faded.
 */
export function AnswerPage({ question, page, lang = "bn" }: AnswerPageProps) {
  const t = COPY[lang];
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const q = digits(lang, question);
  const p = digits(lang, page);
  const sheet = {
    page,
    focus: question,
    showDoubt: false,
    digits: lang === "bn" ? "bangla" : "latin",
    label: t.figure(q, p),
  } as const;

  // Open once the page is rendered inside, so focus lands on the close button.
  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
  }, [open]);

  return (
    <>
      <div className="relative overflow-hidden rounded-[14px] border border-line bg-surface">
        <ScriptSheet {...sheet} />
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={t.enlarge(p)}
          onClick={() => setOpen(true)}
          className="absolute inset-0 cursor-zoom-in rounded-[13px] focus-visible:outline-offset-[-3px]"
        />
      </div>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        className="m-auto max-h-[calc(100vh-24px)] w-[560px] max-w-[calc(100vw-24px)] overflow-y-auto rounded-[16px] bg-surface p-3 text-ink shadow-float backdrop:bg-ink/60"
      >
        {open && (
          <div lang={lang} className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3 pl-1">
              <p id={titleId} className="font-ui text-[15px]/[22px] font-semibold">
                {t.title(p)}
              </p>
              <button
                type="button"
                aria-label={t.close}
                onClick={() => dialog.current?.close()}
                className="grid size-11 shrink-0 place-items-center rounded-full text-ink-2 transition-colors hover:bg-sunken"
              >
                <X aria-hidden="true" size={20} />
              </button>
            </div>
            <ScriptSheet {...sheet} lines="page" />
          </div>
        )}
      </dialog>
    </>
  );
}
