"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { annualExam, q3 } from "@/data/demo";
import { answerLanguages, type AnswerLanguage } from "@/data/exam";
import { MarkingRules } from "./MarkingRules";
import { RubricPoints } from "./RubricPoints";
import { TryRubric } from "./TryRubric";

const control = "rounded-[8px] bg-surface text-ink ring-1 ring-line-strong ring-inset";

function LongTextField({ label, hint, defaultValue, rows }: { label: string; hint: string; defaultValue: string; rows: number }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-0.5">
        <label htmlFor={id} className="text-[13px] leading-[17px] font-semibold text-ink">
          {label}
        </label>
        <p id={`${id}-hint`} className="text-xs leading-4 text-muted">
          {hint}
        </p>
      </div>
      <textarea
        id={id}
        lang="bn"
        rows={rows}
        aria-describedby={`${id}-hint`}
        defaultValue={defaultValue}
        className={`${control} field-sizing-content w-full resize-none px-3.5 py-2.5 text-[15px] leading-[25px] focus:ring-[1.5px] focus:ring-ink`}
      />
    </div>
  );
}

interface QuestionEditorProps {
  marks: number;
  onMarksChange: (marks: number) => void;
}

/** Question 3: its marks, wording, model answer, rubric, rules and a dry run. */
export function QuestionEditor({ marks, onMarksChange }: QuestionEditorProps) {
  const marksId = useId();
  const languageId = useId();
  const [marksText, setMarksText] = useState(String(marks));
  const [language, setLanguage] = useState<AnswerLanguage>(answerLanguages[0]);

  const onMarksInput = (text: string) => {
    setMarksText(text);
    const value = Number(text);
    if (text !== "" && Number.isInteger(value) && value >= 1 && value <= annualExam.fullMarks) onMarksChange(value);
  };

  return (
    <section
      aria-labelledby={`${marksId}-title`}
      className="@container flex min-w-0 flex-1 flex-col gap-6 rounded-[12px] bg-surface p-5 ring-1 ring-line ring-inset sm:p-7"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex flex-col gap-0.5">
          <p className="text-xs leading-[17px] text-muted">Topic: {q3.topicLong}</p>
          <h2 id={`${marksId}-title`} className="font-display text-2xl leading-[29px] text-ink">
            Question {q3.number}
          </h2>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor={marksId} className="text-xs leading-4 font-semibold text-ink-2">
              Marks
            </label>
            <input
              id={marksId}
              type="number"
              inputMode="numeric"
              min={1}
              max={annualExam.fullMarks}
              value={marksText}
              onChange={(e) => onMarksInput(e.target.value)}
              onBlur={() => setMarksText(String(marks))}
              className={`${control} h-9 w-16 [appearance:textfield] px-3 text-sm font-semibold max-md:h-11 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={languageId} className="text-xs leading-4 font-semibold text-ink-2">
              Students may answer in
            </label>
            <div className="relative">
              <select
                id={languageId}
                value={language}
                onChange={(e) => setLanguage(e.target.value as AnswerLanguage)}
                className={`${control} h-9 w-[196px] cursor-pointer appearance-none pr-9 pl-3 text-sm font-semibold max-md:h-11`}
              >
                {answerLanguages.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                size={14}
                className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted"
              />
            </div>
          </div>
        </div>
      </div>

      <LongTextField label="Question" hint="Shown to students exactly as written" defaultValue={q3.questionBn} rows={1} />
      <LongTextField label="Model answer" hint="Rubrix compares meaning, not exact wording" defaultValue={q3.modelAnswerBn} rows={3} />

      <RubricPoints marks={marks} />

      <div className="grid gap-5 @[44rem]:grid-cols-2">
        <MarkingRules />
        <TryRubric />
      </div>
    </section>
  );
}
