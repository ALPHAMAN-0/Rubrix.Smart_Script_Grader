"use client";

import { ArrowRight, Eye, RotateCcw, TriangleAlert } from "lucide-react";
import { useCallback, useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  addPoint,
  addQuestion,
  defaultQuestionId,
  examTitle,
  moveQuestion,
  questionFromQuery,
  removeQuestion,
  SAMPLE_EXAM,
  savedLabel,
  updateQuestion,
  type DraftQuestion,
  type ExamDraft,
} from "@/data/exam";
import { ExamHeader, SavedNote, SetupSteps } from "./ExamHeader";
import { ExamQuery } from "./ExamQuery";
import { QuestionEditor } from "./QuestionEditor";
import { QuestionOutline } from "./QuestionOutline";
import { useExamDraft } from "./useExamDraft";

function DiscardConfirm({ onKeep, onDiscard }: { onKeep: () => void; onDiscard: () => void }) {
  const titleId = useId();
  return (
    <div
      role="group"
      aria-labelledby={titleId}
      className="flex flex-wrap items-center gap-x-3 gap-y-3 rounded-md bg-warn-soft px-[18px] py-3"
    >
      <TriangleAlert aria-hidden="true" size={16} className="shrink-0 text-warn" />
      <div className="flex min-w-[220px] flex-1 flex-col gap-0.5">
        <p id={titleId} className="text-[13px] leading-[17px] font-semibold text-ink">
          Discard every change?
        </p>
        <p className="text-xs leading-4 text-ink-2">
          The sample exam comes back: {SAMPLE_EXAM.questions.length} questions, {SAMPLE_EXAM.details.fullMarks} marks. Marks
          and releases on other screens stay as they are.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {/* The panel opened from a click, so its safe choice takes focus. */}
        <Button variant="secondary" size="sm" onClick={onKeep} autoFocus>
          Keep editing
        </Button>
        <Button size="sm" icon={RotateCcw} onClick={onDiscard}>
          Discard changes
        </Button>
      </div>
    </div>
  );
}

function insertAt<T>(items: readonly T[], index: number, item: T): T[] {
  return [...items.slice(0, index), item, ...items.slice(index)];
}

/** 03 Create Exam & Rubric: step 2 of setting up the Annual exam. Every question can be edited. */
export function CreateExamScreen() {
  const { draft, change, discard, edited } = useExamDraft();
  const [openId, setOpenId] = useState<string | null>(null);
  const [query, setQuery] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const [removed, setRemoved] = useState<{ question: DraftQuestion; index: number } | null>(null);
  const [confirming, setConfirming] = useState(false);
  const discardId = useId();
  const onQuery = useCallback((q: string | null) => setQuery(q), []);

  const { questions } = draft;
  const byId = (id: string | null) => questions.findIndex((q) => q.id === id);
  // The question the teacher opened, else the one in ?q=N, else the design's question 3.
  let index = byId(openId);
  if (index < 0) index = questionFromQuery(query, questions.length) ?? byId(defaultQuestionId);
  if (index < 0) index = 0;
  const question = questions[index];
  const position = index + 1;

  // Once the teacher opens a question, the address names it (?q=N), so a reload comes back to it.
  useEffect(() => {
    if (openId !== null && window.location.search !== `?q=${position}`) window.history.replaceState(null, "", `?q=${position}`);
  }, [openId, position]);

  const open = (i: number) => {
    setOpenId(questions[i].id);
    setJustAdded(null);
  };
  const edit = (fn: (d: ExamDraft) => ExamDraft) => {
    change(fn);
    setRemoved(null);
  };
  const add = () => {
    const id = `new-${draft.nextId}`;
    edit(addQuestion);
    setOpenId(id);
    setJustAdded(id);
  };
  const remove = () => {
    change((d) => removeQuestion(d, question.id));
    setRemoved({ question, index });
    setOpenId((questions[index + 1] ?? questions[index - 1]).id);
  };
  const undo = () => {
    if (!removed) return;
    change((d) => ({ ...d, questions: insertAt(d.questions, removed.index, removed.question) }));
    setOpenId(removed.question.id);
    setRemoved(null);
  };
  const discardAll = () => {
    discard();
    window.history.replaceState(null, "", window.location.pathname);
    setOpenId(null);
    setQuery(null);
    setRemoved(null);
    setConfirming(false);
  };

  return (
    <div className="flex flex-col gap-[22px]">
      <ExamQuery onQuestion={onQuery} />
      <ExamHeader crumb="New exam" title={examTitle(draft.details)}>
        <SavedNote>{savedLabel(edited ? draft.savedAt : null)}</SavedNote>
        {edited && (
          <Button id={discardId} variant="ghost" icon={RotateCcw} aria-expanded={confirming} onClick={() => setConfirming(true)}>
            Discard changes
          </Button>
        )}
        <Button href="/student/" variant="secondary" icon={Eye}>
          Preview as student
        </Button>
        <Button href="/teacher/upload/" icon={ArrowRight}>
          Next: upload scripts
        </Button>
      </ExamHeader>

      {confirming && (
        <DiscardConfirm
          onKeep={() => {
            setConfirming(false);
            document.getElementById(discardId)?.focus();
          }}
          onDiscard={discardAll}
        />
      )}

      <SetupSteps current="questions" />

      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <QuestionOutline
          questions={questions}
          openIndex={index}
          fullMarks={draft.details.fullMarks}
          onOpen={open}
          onAdd={add}
          notice={
            removed && (
              <>
                <span>Question {removed.index + 1} removed.</span>
                <button type="button" onClick={undo} className="link-draw rounded-sm font-semibold text-ink max-md:min-h-11">
                  Undo
                </button>
              </>
            )
          }
        />
        <QuestionEditor
          key={question.id}
          question={question}
          number={index + 1}
          count={questions.length}
          fullMarks={draft.details.fullMarks}
          nextPointId={`new-p${draft.nextId}`}
          focusTitle={justAdded === question.id}
          onChange={(patch) => edit((d) => updateQuestion(d, question.id, patch))}
          onAddPoint={() => edit((d) => addPoint(d, question.id))}
          onMove={(by) => edit((d) => moveQuestion(d, question.id, by))}
          onRemove={remove}
        />
      </div>
    </div>
  );
}
