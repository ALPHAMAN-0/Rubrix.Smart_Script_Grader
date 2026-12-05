"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RubricReviewCard } from "@/components/rubric/RubricReviewCard";
import { nusratAnswers, q3, q3Rubric, type Answer, type RubricPoint } from "@/data/demo";
import { formatMark, sumBy } from "@/lib/marks";
import { AcceptBar } from "./AcceptBar";
import { AnswersNavigator } from "./AnswersNavigator";
import { FeedbackEditor } from "./FeedbackEditor";
import { MarkingExplained } from "./MarkingExplained";
import { ReviewTopBar } from "./ReviewTopBar";
import { ScriptViewer } from "./ScriptViewer";

/** Enter belongs to these while they have focus, so the shortcut leaves them alone. */
const OWNS_ENTER = "input, textarea, select, button, a[href], summary, [contenteditable]:not([contenteditable='false']), [role='button'], [role='link'], [role='switch'], [role='checkbox'], [role='menuitem'], [role='option'], [role='tab']";

/**
 * 05 Script Review: one answer of one script, with the teacher in charge.
 * The rubric marks live here so the sheet, the answer list, the script total
 * and the accept button all follow every change.
 */
export function ReviewScreen() {
  const [points, setPoints] = useState<RubricPoint[]>(q3Rubric);
  const [approved, setApproved] = useState(false);
  const [focusUndo, setFocusUndo] = useState(false);
  const [message, setMessage] = useState("");
  const [showDoubt, setShowDoubt] = useState(false);

  const total = sumBy(points, (p) => p.awarded);
  const max = sumBy(points, (p) => p.max);

  const answers = useMemo<Answer[]>(
    () =>
      nusratAnswers.map((answer) =>
        answer.number === q3.number ? { ...answer, awarded: total, state: approved ? "approved" : "reviewing" } : answer,
      ),
    [total, approved],
  );

  const accept = useCallback(
    (byClick: boolean) => {
      setApproved(true);
      setFocusUndo(byClick);
      setMessage(`Q${q3.number} approved with ${formatMark(total)} of ${formatMark(max)} marks. Q${q3.number + 1} opens in the full version.`);
    },
    [total, max],
  );

  const undo = () => {
    setApproved(false);
    setMessage(`Approval undone. Q${q3.number} is back in review.`);
  };

  const changePoints = (next: RubricPoint[]) => {
    setPoints(next);
    if (approved) {
      setApproved(false);
      setMessage(`Marks changed. Q${q3.number} is back in review.`);
    }
  };

  useEffect(() => {
    if (approved) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.defaultPrevented || e.repeat || e.isComposing) return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target instanceof Element && e.target.closest(OWNS_ENTER)) return;
      e.preventDefault();
      accept(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [approved, accept]);

  return (
    <div className="flex flex-col lg:h-dvh">
      <ReviewTopBar className="shrink-0" />

      <div className="grid flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-[76px_minmax(0,1fr)_400px] lg:grid-rows-[minmax(0,1fr)] xl:grid-cols-[256px_minmax(0,1fr)_440px]">
        <AnswersNavigator
          answers={answers}
          current={q3.number}
          className="border-line max-lg:order-3 max-lg:border-t lg:min-h-0 lg:border-r"
        />

        <ScriptViewer points={points} showDoubt={showDoubt} className="min-w-0 max-lg:order-1 lg:min-h-0" />

        <div className="flex flex-col border-line bg-surface max-lg:order-2 max-lg:border-t lg:min-h-0 lg:border-l">
          <h2 className="sr-only">
            Marking question {q3.number}
          </h2>
          <div className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
            <RubricReviewCard points={points} onPointsChange={changePoints} />
            <div className="flex flex-col gap-[18px] px-6 pt-[18px] pb-6">
              <FeedbackEditor />
              <MarkingExplained showDoubt={showDoubt} onShowDoubtChange={setShowDoubt} />
            </div>
          </div>
          <AcceptBar
            question={q3.number}
            total={total}
            approved={approved}
            message={message}
            focusUndo={focusUndo}
            onAccept={() => accept(true)}
            onUndo={undo}
            className="max-lg:sticky max-lg:bottom-0 max-lg:z-10"
          />
        </div>
      </div>
    </div>
  );
}
