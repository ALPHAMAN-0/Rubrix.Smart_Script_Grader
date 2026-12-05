"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RubricReviewCard } from "@/components/rubric/RubricReviewCard";
import type { PageNumber } from "@/components/script/ScriptSheet";
import type { Answer, RubricPoint } from "@/data/demo";
import { examQuestion, examQuestions, questionTotal, scriptTotal } from "@/data/exam-content";
import { nextUnapproved, scriptsApproved } from "@/data/review";
import { doubtfulWordBox } from "@/data/script-pages";
import { formatMark, sumBy } from "@/lib/marks";
import { AcceptBar } from "./AcceptBar";
import { AnswersNavigator } from "./AnswersNavigator";
import { FeedbackEditor } from "./FeedbackEditor";
import { FlagDialog } from "./FlagDialog";
import { MarkingExplained } from "./MarkingExplained";
import { ReviewQueueDrawer } from "./ReviewQueueDrawer";
import { ReviewTopBar } from "./ReviewTopBar";
import { ScriptViewer } from "./ScriptViewer";
import { useReview } from "./useReview";

/** Enter belongs to these while they have focus, so the shortcut leaves them alone. */
const OWNS_ENTER =
  "input, textarea, select, button, a[href], summary, dialog, [contenteditable]:not([contenteditable='false']), [role='button'], [role='link'], [role='switch'], [role='checkbox'], [role='menuitem'], [role='option'], [role='tab'], [role='dialog']";

const firstPage = (question: number) => examQuestion(question).page as PageNumber;

interface ReviewScreenProps {
  /** The question to open first, e.g. from `?q=5`. Defaults to question 3, where the review left off. */
  initialQuestion?: number;
}

/**
 * 05 Script Review: one script, answer by answer, with the teacher in charge.
 * Marks, approvals and the flag are saved in this browser (STORE_KEYS.review), so the
 * sheet, the answer list, the script total, the dashboard and the accept button all follow every change.
 */
export function ReviewScreen({ initialQuestion = 3 }: ReviewScreenProps) {
  const { review, setMarks, approve, reopen, setFlag } = useReview();
  const [open, setOpen] = useState(initialQuestion);
  const [page, setPage] = useState<PageNumber>(() => firstPage(initialQuestion));
  const [showDoubt, setShowDoubt] = useState(false);
  const [message, setMessage] = useState("");
  const [undoQuestion, setUndoQuestion] = useState<number | null>(null);
  const [justFinished, setJustFinished] = useState(false);
  const [queueAt, setQueueAt] = useState<number | null>(null);
  const [flagging, setFlagging] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const { marks, approved } = review;
  const question = examQuestion(open);
  const savedMarks = marks[open];
  const points = useMemo<RubricPoint[]>(
    () => question.rubric.map((p, i) => ({ ...p, awarded: savedMarks?.[i] ?? p.awarded })),
    [question, savedMarks],
  );
  const total = sumBy(points, (p) => p.awarded);
  const max = question.marks;
  const isApproved = approved.includes(open);
  const allApproved = examQuestions.every((q) => approved.includes(q.number));
  const liveTotal = scriptTotal(marks);
  const nextQuestion = nextUnapproved(open, [...approved, open]);

  const answers = useMemo<Answer[]>(
    () =>
      examQuestions.map((q) => ({
        number: q.number,
        title: q.title,
        titleBn: q.titleBn,
        noteBn: q.noteBn,
        max: q.marks,
        awarded: questionTotal(marks, q.number),
        state: approved.includes(q.number) ? "approved" : q.number === open ? "reviewing" : q.doubtfulWord ? "check" : "marked",
      })),
    [marks, approved, open],
  );

  const openQuestion = useCallback((n: number) => {
    setOpen(n);
    setPage(firstPage(n));
    setShowDoubt(false);
    setMessage("");
    setUndoQuestion(null);
  }, []);

  const accept = useCallback(() => {
    approve(open);
    const done = `Q${open} approved with ${formatMark(total)} of ${formatMark(max)} marks.`;
    if (nextQuestion === null) {
      setJustFinished(true);
      setMessage(done);
      setUndoQuestion(open);
      return;
    }
    openQuestion(nextQuestion);
    setMessage(`${done} Q${nextQuestion} is open.`);
    setUndoQuestion(open);
  }, [approve, open, total, max, nextQuestion, openQuestion]);

  const undo = (n: number) => {
    reopen(n);
    openQuestion(n);
    setJustFinished(false);
    setMessage(`Approval undone. Q${n} is back in review.`);
  };

  const changePoints = (next: RubricPoint[]) => {
    setMarks(
      open,
      next.map((p) => p.awarded),
    );
    setUndoQuestion(null);
    setJustFinished(false);
    setMessage(isApproved ? `Marks changed. Q${open} is back in review.` : "");
  };

  const showDoubtfulWord = (show: boolean) => {
    setShowDoubt(show);
    const box = doubtfulWordBox(open);
    if (show && box) setPage(box.page);
  };

  // A newly opened answer starts at its question, not where the last one was scrolled to.
  useEffect(() => {
    if (panelRef.current) panelRef.current.scrollTop = 0;
  }, [open]);

  // Enter accepts the open answer, unless focus is in a field, on a control or in a dialog.
  useEffect(() => {
    if (isApproved || flagging || queueAt !== null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.defaultPrevented || e.repeat || e.isComposing) return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target instanceof Element && e.target.closest(OWNS_ENTER)) return;
      e.preventDefault();
      accept();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isApproved, flagging, queueAt, accept]);

  const nusratLive = {
    total: liveTotal,
    approved: allApproved,
    wordsToCheck: examQuestions.filter((q) => q.doubtfulWord && !approved.includes(q.number)).length,
    flagged: review.flagged,
  };

  return (
    <div className="flex flex-col lg:h-dvh">
      <ReviewTopBar
        approved={scriptsApproved(allApproved)}
        flagged={review.flagged}
        flagReason={review.flagReason}
        onPrevious={() => setQueueAt(0)}
        onNext={() => setQueueAt(1)}
        onFlag={() => setFlagging(true)}
        onRemoveFlag={() => setFlag(null)}
        className="shrink-0"
      />

      <div className="grid flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-[76px_minmax(0,1fr)_400px] lg:grid-rows-[minmax(0,1fr)] xl:grid-cols-[256px_minmax(0,1fr)_440px]">
        <AnswersNavigator
          answers={answers}
          current={open}
          onOpen={openQuestion}
          className="border-line max-lg:order-3 max-lg:border-t lg:min-h-0 lg:border-r"
        />

        <ScriptViewer
          question={open}
          page={page}
          onPageChange={setPage}
          marks={marks}
          showDoubt={showDoubt}
          className="min-w-0 max-lg:order-1 lg:min-h-0"
        />

        <div className="flex flex-col border-line bg-surface max-lg:order-2 max-lg:border-t lg:min-h-0 lg:border-l">
          <h2 className="sr-only">Marking question {open}</h2>
          <div ref={panelRef} className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
            <RubricReviewCard question={open} points={points} onPointsChange={changePoints} />
            <div className="flex flex-col gap-[18px] px-6 pt-[18px] pb-6">
              <FeedbackEditor question={open} />
              <MarkingExplained question={open} showDoubt={showDoubt} onShowDoubtChange={showDoubtfulWord} />
            </div>
          </div>
          <AcceptBar
            question={open}
            total={total}
            approved={isApproved}
            nextQuestion={nextQuestion}
            scriptDone={allApproved ? liveTotal : null}
            message={message}
            undoQuestion={undoQuestion}
            focusNext={justFinished}
            onAccept={accept}
            onUndo={undo}
            onOpenNextScript={() => setQueueAt(1)}
            className="max-lg:sticky max-lg:bottom-0 max-lg:z-10"
          />
        </div>
      </div>

      {queueAt !== null && (
        <ReviewQueueDrawer selected={queueAt} onSelect={setQueueAt} onClose={() => setQueueAt(null)} nusratLive={nusratLive} />
      )}

      {flagging && (
        <FlagDialog
          current={review.flagged ? review.flagReason : undefined}
          onSave={(reason) => {
            setFlag(reason);
            setFlagging(false);
          }}
          onClose={() => setFlagging(false)}
        />
      )}
    </div>
  );
}
