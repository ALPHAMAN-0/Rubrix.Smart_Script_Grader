"use client";

import { useId, useState } from "react";
import { Pencil, RotateCcw } from "lucide-react";
import { Segmented } from "@/components/ui/Segmented";
import { nusrat } from "@/data/demo";
import { examQuestion } from "@/data/exam-content";
import type { FeedbackLanguage } from "@/data/review";
import { useFeedbackEdits } from "./useReview";

const LANGUAGES = [
  { value: "bn", label: "বাংলা", lang: "bn" },
  { value: "en", label: "English" },
] as const;

const firstName = nusrat.name.split(" ")[0];

/**
 * The feedback the student will read for the open answer, drafted by Rubrix and edited by
 * the teacher in either language. Edits are kept in this browser, per question and language.
 */
export function FeedbackEditor({ question }: { question: number }) {
  const fieldId = useId();
  const hintId = useId();
  const [language, setLanguage] = useState<FeedbackLanguage>("bn");
  const { edits, setEdit } = useFeedbackEdits();
  const q = examQuestion(question);
  const draft = language === "bn" ? q.feedbackBn : q.feedbackEn;
  const edited = edits[question]?.[language];
  const value = edited ?? draft;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[13px] leading-[17px] font-semibold text-ink">
          <label htmlFor={fieldId}>Feedback {firstName} will see</label>
        </h3>
        {/* The design draws this switch a size smaller than the toolbar's. */}
        <Segmented
          label="Feedback language"
          options={LANGUAGES}
          value={language}
          onChange={setLanguage}
          className="gap-0.5! rounded-[6px]! p-0.5! [&>button]:rounded-[4px] [&>button]:px-2 [&>button]:text-[11px] [&>button]:leading-[15px] md:[&>button]:min-h-[19px]"
        />
      </div>
      <textarea
        id={fieldId}
        lang={language}
        aria-describedby={hintId}
        value={value}
        onChange={(e) => setEdit(question, language, e.target.value === draft ? null : e.target.value)}
        rows={3}
        className="field-sizing-content min-h-[66px] w-full resize-none rounded-[8px] bg-canvas px-3 py-2.5 text-sm leading-[22px] text-ink ring-1 ring-line ring-inset focus:bg-surface"
      />
      <div className="flex items-start justify-between gap-3">
        <p id={hintId} className="flex items-start gap-1.5 text-xs leading-4 text-muted">
          <Pencil aria-hidden="true" size={12} className="mt-0.5 shrink-0" />
          {edited === undefined ? "Drafted by Rubrix from your rubric. Edit before it reaches the student." : "Your edit, saved in this browser."}
        </p>
        {edited !== undefined && (
          <button
            type="button"
            onClick={() => setEdit(question, language, null)}
            className="link-draw inline-flex shrink-0 items-center gap-1 text-xs leading-4 font-semibold text-ink-2 max-md:min-h-11"
          >
            <RotateCcw aria-hidden="true" size={12} />
            Use Rubrix&apos;s draft
          </button>
        )}
      </div>
    </div>
  );
}
