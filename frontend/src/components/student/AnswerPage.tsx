"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { ScriptSheet } from "@/components/script/ScriptSheet";
import { q3AnswerPage } from "@/data/student";
import { toBanglaDigits } from "@/lib/marks";

/*
 * The student view leaves out the teacher's "Rubrix is not sure of this word"
 * hint (the dashed underline and "?" dot), as the design does.
 */

/*
 * The design shows the page 358px wide, moved up 36px, in a 231px window.
 * Margins and aspect ratios keep that crop at any width.
 */
const CROP_TOP = (36 / 358) * 100;
const WINDOW = "aspect-[358/231]";
const CROP_TO = 418;

const page = toBanglaDigits(q3AnswerPage);

/** Nusrat's answer, cropped as in the design; a tap opens the whole page in a modal dialog. */
export function AnswerPage() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const titleId = useId();

  // Open once the page is rendered inside, so focus lands on the close button.
  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
  }, [open]);

  return (
    <>
      <div className={`relative ${WINDOW} overflow-hidden rounded-[14px] border border-line bg-surface`}>
        <ScriptSheet lines="answer" cropTo={CROP_TO} showDoubt={false} digits="bangla" label="তোমার উত্তর, প্রশ্ন ৩, পৃষ্ঠা ২" style={{ marginTop: `-${CROP_TOP}%` }} />
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`তোমার উত্তরের পৃষ্ঠা ${page} বড় করে দেখো`}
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
          <div lang="bn" className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3 pl-1">
              <p id={titleId} className="font-ui text-[15px]/[22px] font-semibold">
                {`তোমার উত্তর · পৃষ্ঠা ${page}`}
              </p>
              <button
                type="button"
                aria-label="বন্ধ করো"
                onClick={() => dialog.current?.close()}
                className="grid size-11 shrink-0 place-items-center rounded-full text-ink-2 transition-colors hover:bg-sunken"
              >
                <X aria-hidden="true" size={20} />
              </button>
            </div>
            <ScriptSheet lines="page" showDoubt={false} digits="bangla" label="তোমার উত্তর, প্রশ্ন ৩, পৃষ্ঠা ২" />
          </div>
        )}
      </dialog>
    </>
  );
}
