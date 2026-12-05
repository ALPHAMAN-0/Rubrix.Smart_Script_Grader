"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Check, Circle, CircleCheck, Pencil } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SHORT_TOPIC, type QuestionEdit } from "@/data/practice-sets";
import type { PracticeQuestion } from "@/data/practice";
import { cn } from "@/lib/cn";

const FIELD =
  "w-full resize-y rounded-[8px] bg-surface px-2.5 py-2 text-sm leading-5 text-ink ring-1 ring-line-strong ring-inset focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sky aria-[invalid=true]:ring-warn";

function Answers({ question }: { question: PracticeQuestion }) {
  if (question.kind === "numeric") {
    return (
      <p className="inline-flex items-center gap-2 self-start rounded-[8px] bg-ok-soft px-2.5 py-[7px] text-[13px] leading-[18px] font-semibold text-ok-text">
        <CircleCheck aria-hidden="true" size={14} strokeWidth={2.2} className="shrink-0 text-ok" />
        Answer: {question.answer} {question.unit}
      </p>
    );
  }
  return (
    <ul aria-label="Options" className="grid gap-2 sm:grid-cols-2">
      {question.options.map((option, i) => {
        const right = i === question.answer;
        const Icon = right ? CircleCheck : Circle;
        return (
          <li
            key={option.en}
            className={cn(
              "flex items-center gap-2 rounded-[8px] px-2.5 py-[7px] text-[13px] leading-[18px]",
              right ? "bg-ok-soft font-semibold text-ok-text" : "text-ink-2 ring-1 ring-line ring-inset",
            )}
          >
            <Icon aria-hidden="true" size={14} strokeWidth={2.2} className={cn("shrink-0", right ? "text-ok" : "text-line-strong")} />
            <span className="min-w-0">
              {option.en}
              {right && <span className="sr-only"> (right answer)</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function EditForm({
  question,
  onSave,
  onCancel,
}: {
  question: PracticeQuestion;
  onSave: (edit: QuestionEdit) => void;
  onCancel: () => void;
}) {
  const [promptEn, setPromptEn] = useState(question.promptEn);
  const [promptBn, setPromptBn] = useState(question.promptBn);
  const [error, setError] = useState(false);
  const english = useRef<HTMLTextAreaElement>(null);
  const enId = useId();
  const bnId = useId();
  const errorId = useId();

  useEffect(() => english.current?.focus(), []);

  function submit(event: FormEvent) {
    event.preventDefault();
    const edit = { promptEn: promptEn.trim(), promptBn: promptBn.trim() };
    if (!edit.promptEn || !edit.promptBn) {
      setError(true);
      return;
    }
    onSave(edit);
  }

  const invalid = (value: string) => (error && !value.trim() ? true : undefined);

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={enId} className="text-xs leading-4 font-semibold text-ink-2">
          Question in English
        </label>
        <textarea
          id={enId}
          ref={english}
          rows={2}
          value={promptEn}
          onChange={(event) => setPromptEn(event.target.value)}
          aria-invalid={invalid(promptEn)}
          aria-describedby={error ? errorId : undefined}
          className={FIELD}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={bnId} className="text-xs leading-4 font-semibold text-ink-2">
          Question in Bangla
        </label>
        <textarea
          id={bnId}
          lang="bn"
          rows={2}
          value={promptBn}
          onChange={(event) => setPromptBn(event.target.value)}
          aria-invalid={invalid(promptBn)}
          aria-describedby={error ? errorId : undefined}
          className={FIELD}
        />
      </div>
      {error && (
        <p id={errorId} className="text-xs leading-4 font-semibold text-warn-text">
          Write the question in English and in Bangla.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm" icon={Check}>
          Save
        </Button>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

/** One question of a set: what the student sees, the right answer, and an inline edit. */
export function QuestionItem({
  number,
  question,
  edited,
  editable,
  onSave,
}: {
  number: number;
  question: PracticeQuestion;
  edited: boolean;
  editable: boolean;
  onSave: (edit: QuestionEdit) => void;
}) {
  const [editing, setEditing] = useState(false);
  const item = useRef<HTMLLIElement>(null);
  const [refocus, setRefocus] = useState(false);

  // Back on the Edit button after Save or Cancel, so the keyboard stays in place.
  useEffect(() => {
    if (!refocus) return;
    item.current?.querySelector<HTMLElement>("[data-edit]")?.focus();
  }, [refocus]);

  function close() {
    setEditing(false);
    setRefocus(true);
  }

  return (
    <li ref={item} className={cn("flex flex-wrap gap-x-3.5 gap-y-1 border-b border-line px-5 py-4 last:border-b-0 sm:px-6", editing && "bg-canvas")}>
      <span
        aria-hidden="true"
        className="grid size-7 shrink-0 place-items-center rounded-full bg-sunken font-mono text-[13px] font-semibold text-ink"
      >
        {number}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="sr-only">Question {number}: </span>
          <span className="rounded-sm bg-sunken px-2 py-[3px] text-xs leading-4 font-medium text-ink-2">{SHORT_TOPIC[question.topicId]}</span>
          <span className="text-xs leading-4 text-muted">{question.kind === "choice" ? "Pick one" : "Type a number"}</span>
          {edited && (
            <span className="inline-flex items-center gap-1 text-xs leading-4 font-semibold text-sky-text">
              <Pencil aria-hidden="true" size={12} strokeWidth={2.2} />
              Edited by you
            </span>
          )}
        </p>
        {editing ? (
          <EditForm
            question={question}
            onCancel={close}
            onSave={(edit) => {
              onSave(edit);
              close();
            }}
          />
        ) : (
          <>
            <p className="text-[15px] leading-[22px] font-medium text-ink">{question.promptEn}</p>
            <p lang="bn" className="text-[13px] leading-5 text-muted">
              {question.promptBn}
            </p>
            <Answers question={question} />
          </>
        )}
      </div>
      {editable && !editing && (
        // Beside the question from 640px; under it, lined up with the text, on phones.
        <div className="self-start max-sm:basis-full max-sm:pl-[30px]">
          <Button
            data-edit=""
            variant="ghost"
            size="sm"
            icon={Pencil}
            onClick={() => {
              setRefocus(false);
              setEditing(true);
            }}
          >
            Edit <span className="sr-only">question {number}</span>
          </Button>
        </div>
      )}
    </li>
  );
}
