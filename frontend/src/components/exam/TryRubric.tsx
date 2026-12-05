"use client";

import { Camera } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { tryOptionsOf, tryPointsOf, type DraftQuestion } from "@/data/exam";
import { formatMark } from "@/lib/marks";
import { tryRubric } from "@/lib/try-rubric";

interface TryRubricProps {
  question: DraftQuestion;
  onAnswerChange: (answer: string) => void;
}

/**
 * Marks one typed answer with this question's rubric, live, in the browser
 * (see src/lib/try-rubric.ts). A photo stays on the device: reading handwriting
 * needs the full version's server.
 */
export function TryRubric({ question, onAnswerChange }: TryRubricProps) {
  const headingId = useId();
  const hintId = useId();
  const [photo, setPhoto] = useState<string | null>(null);
  const result = useMemo(() => tryRubric(question.tryAnswer, tryPointsOf(question), tryOptionsOf(question)), [question]);

  return (
    <section aria-labelledby={headingId} className="flex min-w-0 flex-col gap-3 rounded-md bg-surface p-5 ring-1 ring-line ring-inset">
      <div className="flex flex-col gap-0.5">
        <h3 id={headingId} className="text-[13px] leading-[17px] font-semibold text-ink">
          Try your rubric before the exam
        </h3>
        <p id={hintId} className="text-xs leading-[17px] text-muted">
          Type or photograph one answer to see how Rubrix would mark it.
        </p>
      </div>

      <textarea
        aria-labelledby={headingId}
        aria-describedby={hintId}
        lang="bn"
        rows={2}
        value={question.tryAnswer}
        placeholder="Type a student's answer here"
        onChange={(e) => onAnswerChange(e.target.value)}
        className="field-sizing-content min-h-[42px] w-full resize-none rounded-[8px] bg-canvas px-3 py-2.5 text-sm leading-[22px] text-ink placeholder:text-muted"
      />

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="flex items-end gap-2.5">
          <span className="text-xs leading-[23px] text-muted">Would get</span>
          <span className="font-display text-[28px] leading-7 text-pen">{formatMark(result.total)}</span>
          <span className="text-sm leading-[22px] text-muted">/ {formatMark(result.max)}</span>
        </p>
        <ul aria-label="Marks for each rubric point" className="flex flex-wrap items-center gap-2.5">
          {result.points.map((point, i) => (
            <li key={question.points[i].id} className="flex items-center gap-1">
              <span
                aria-hidden="true"
                className="grid size-4 place-items-center rounded-full bg-pen text-[10px] leading-[10px] font-bold text-white"
              >
                {i + 1}
              </span>
              <span className="sr-only">Point {i + 1}: </span>
              <span className="text-[13px] leading-[17px] font-bold text-ink">{formatMark(point.marks)}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-[13px] leading-[19px] text-ink-2">
        {result.reason}
      </p>
      <p role="status" className="rounded-sm bg-warn-soft px-2.5 py-1.5 text-xs leading-4 text-warn-text empty:hidden">
        {result.flagged ? "Very short for full marks: Rubrix would send this answer to you to check." : ""}
      </p>

      <div className="flex flex-col items-start gap-2">
        <label className="btn inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-sm bg-surface px-4 text-sm leading-5 font-semibold whitespace-nowrap text-ink ring-1 ring-line-strong ring-inset hover:shadow-chip has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky max-md:min-h-11">
          <Camera aria-hidden="true" size={16} className="text-ink-2" />
          Photograph an answer
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={(e) => setPhoto(e.target.files?.[0]?.name ?? null)}
          />
        </label>
        <p role="status" className="text-xs leading-4 text-muted empty:hidden">
          {photo
            ? `${photo} stays on this device. Reading handwriting needs the full version, so type the answer above to try it here.`
            : ""}
        </p>
      </div>
    </section>
  );
}
