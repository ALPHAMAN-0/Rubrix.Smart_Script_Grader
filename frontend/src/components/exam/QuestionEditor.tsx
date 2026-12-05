"use client";

import { ArrowDown, ArrowUp, ChevronDown, Trash2, type LucideIcon } from "lucide-react";
import { useId } from "react";
import { answerLanguages, type AnswerLanguage, type DraftQuestion, type RuleId } from "@/data/exam";
import { cn } from "@/lib/cn";
import { MarkingRules } from "./MarkingRules";
import { NumberField } from "./NumberField";
import { RubricPoints } from "./RubricPoints";
import { TryRubric } from "./TryRubric";

const control = "rounded-[8px] bg-surface text-ink ring-1 ring-line-strong ring-inset";
const BANGLA = /[ঀ-৿]/;

interface TextFieldProps {
  label: string;
  hint: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  /** Long fields grow with their text; the title is one line. */
  multiline?: boolean;
  autoFocus?: boolean;
}

function TextField({ label, hint, value, placeholder, onChange, multiline = true, autoFocus }: TextFieldProps) {
  const id = useId();
  const shared = {
    id,
    "aria-describedby": `${id}-hint`,
    lang: BANGLA.test(value) ? "bn" : undefined,
    value,
    placeholder,
    autoFocus,
    className: cn(control, "w-full px-3.5 text-[15px] text-ink placeholder:text-muted focus:ring-[1.5px] focus:ring-ink"),
  };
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
      {multiline ? (
        <textarea
          {...shared}
          rows={1}
          onChange={(e) => onChange(e.target.value)}
          className={cn(shared.className, "field-sizing-content min-h-[45px] resize-none py-2.5 leading-[25px]")}
        />
      ) : (
        <input {...shared} onChange={(e) => onChange(e.target.value)} className={cn(shared.className, "h-[45px] max-md:h-11")} />
      )}
    </div>
  );
}

function ToolButton({ icon: Icon, label, disabled, onClick }: { icon: LucideIcon; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        control,
        "grid size-9 place-items-center text-ink-2 transition-colors hover:bg-sunken hover:text-ink max-md:size-11",
        "disabled:cursor-not-allowed disabled:text-line-strong disabled:hover:bg-surface",
      )}
    >
      <Icon aria-hidden="true" size={16} />
    </button>
  );
}

interface QuestionEditorProps {
  question: DraftQuestion;
  /** Its place on the paper, from 1. */
  number: number;
  count: number;
  /** A question's marks can be anything from 1 to the exam's full marks. */
  fullMarks: number;
  /** The id the next added rubric point will get. */
  nextPointId: string;
  /** Put the cursor in the title (a question the teacher just added). */
  focusTitle?: boolean;
  onChange: (change: Partial<DraftQuestion>) => void;
  onAddPoint: () => void;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
}

/** One question: its marks, wording, model answer, rubric, rules and a dry run. Every change is saved. */
export function QuestionEditor({
  question,
  number,
  count,
  fullMarks,
  nextPointId,
  focusTitle,
  onChange,
  onAddPoint,
  onMove,
  onRemove,
}: QuestionEditorProps) {
  const marksId = useId();
  const languageId = useId();

  const toggleRule = (id: RuleId) => {
    const { rules } = question;
    if (id === "half-marks") onChange({ rules: { ...rules, halfMarks: !rules.halfMarks } });
    else if (id === "spelling") onChange({ rules: { ...rules, spelling: !rules.spelling } });
    else if (id === "short-answers") onChange({ rules: { ...rules, flagShort: !rules.flagShort } });
    else onChange({ language: question.language === "Bangla or English" ? "Bangla only" : "Bangla or English" });
  };

  return (
    <section
      aria-labelledby={`${marksId}-title`}
      className="@container flex min-w-0 flex-1 flex-col gap-6 rounded-[12px] bg-surface p-5 ring-1 ring-line ring-inset sm:p-7"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex flex-col gap-0.5">
          <p className="text-xs leading-[17px] text-muted">{question.topic ? `Topic: ${question.topic}` : "New question"}</p>
          <h2 id={`${marksId}-title`} className="font-display text-2xl leading-[29px] text-ink">
            Question {number}
          </h2>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex items-center gap-1.5">
            <ToolButton icon={ArrowUp} label={`Move question ${number} up`} disabled={number === 1} onClick={() => onMove(-1)} />
            <ToolButton icon={ArrowDown} label={`Move question ${number} down`} disabled={number === count} onClick={() => onMove(1)} />
            <ToolButton icon={Trash2} label={`Remove question ${number}`} disabled={count === 1} onClick={onRemove} />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={marksId} className="text-xs leading-4 font-semibold text-ink-2">
              Marks
            </label>
            <NumberField
              id={marksId}
              value={question.marks}
              min={1}
              max={fullMarks}
              onChange={(marks) => onChange({ marks })}
              className={`${control} h-9 w-16 px-3 text-sm font-semibold max-md:h-11`}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={languageId} className="text-xs leading-4 font-semibold text-ink-2">
              Students may answer in
            </label>
            <div className="relative">
              <select
                id={languageId}
                value={question.language}
                onChange={(e) => onChange({ language: e.target.value as AnswerLanguage })}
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

      <TextField
        label="Title"
        hint="Shown in the question list and on reports"
        value={question.title}
        placeholder="For example: Newton's second law"
        onChange={(title) => onChange({ title })}
        multiline={false}
        autoFocus={focusTitle}
      />
      <TextField
        label="Question"
        hint="Shown to students exactly as written"
        value={question.question}
        placeholder="Type the question as students will see it"
        onChange={(text) => onChange({ question: text })}
      />
      <TextField
        label="Model answer"
        hint="Rubrix compares meaning, not exact wording"
        value={question.modelAnswer}
        placeholder="The answer you would give full marks"
        onChange={(modelAnswer) => onChange({ modelAnswer })}
      />

      <RubricPoints
        points={question.points}
        marks={question.marks}
        nextPointId={nextPointId}
        onChange={(points) => onChange({ points })}
        onAdd={onAddPoint}
      />

      <div className="grid gap-5 @[44rem]:grid-cols-2">
        <MarkingRules
          rules={question.rules}
          bothLanguages={question.language === "Bangla or English"}
          threshold={question.threshold}
          onToggle={toggleRule}
          onThreshold={(threshold) => onChange({ threshold })}
        />
        <TryRubric question={question} onAnswerChange={(tryAnswer) => onChange({ tryAnswer })} />
      </div>
    </section>
  );
}
