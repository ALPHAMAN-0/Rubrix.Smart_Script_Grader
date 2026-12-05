"use client";

import { forwardRef, useId } from "react";
import { CircleCheck, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { annualExam } from "@/data/demo";
import {
  PRACTICE_MINUTES,
  SHORT_TOPIC,
  topicList,
  withEdits,
  type PracticeSetDraft,
  type QuestionEdit,
  type SavedSet,
} from "@/data/practice-sets";
import { formatClock, formatRoll } from "@/data/upload";
import { QuestionItem } from "./QuestionItem";
import { SetStatusBadge } from "./SetStatusBadge";

function titleFor(set: PracticeSetDraft): string {
  return set.kind === "class" ? `Practice set for ${set.name}` : `${set.name}'s practice set`;
}

function subFor(set: PracticeSetDraft): string {
  const about = `${set.questions.length} questions on ${set.kind === "class" ? SHORT_TOPIC[set.topics[0]] : topicList(set.topics)} · about ${PRACTICE_MINUTES} minutes`;
  if (set.kind === "class") return `${set.students} students · ${about}`;
  return `${formatRoll(set.roll)} · ${set.score} / ${annualExam.fullMarks} in the ${annualExam.name} · ${about}`;
}

function noteFor(set: PracticeSetDraft, saved: SavedSet): string {
  const seen = "Students see each question in Bangla and the explanation after they answer.";
  if (saved.status === "sent") {
    const at = saved.sentAt ? ` at ${formatClock(new Date(saved.sentAt))}` : "";
    return `Sent to ${set.recipient}${at}. In this demo nothing leaves this browser.`;
  }
  if (saved.status === "approved") return `Approved. ${seen}`;
  return `${seen} Approve the set to send it.`;
}

/** 06b: the selected set's questions, with Edit (inline), Approve and Send. */
export const SetDetail = forwardRef<
  HTMLElement,
  {
    set: PracticeSetDraft;
    saved: SavedSet;
    onApprove: () => void;
    onSend: () => void;
    onSaveEdit: (questionId: number, edit: QuestionEdit) => void;
  }
>(function SetDetail({ set, saved, onApprove, onSend, onSaveEdit }, ref) {
  const titleId = useId();
  const questions = withEdits(set, saved);
  const sent = saved.status === "sent";

  return (
    <section
      ref={ref}
      aria-labelledby={titleId}
      className="flex min-w-0 scroll-mt-20 flex-col overflow-hidden rounded-[12px] bg-surface ring-1 ring-line ring-inset"
    >
      <div className="flex items-start gap-4 border-b border-line px-5 py-5 sm:px-6">
        <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
          <h2 id={titleId} className="text-lg leading-[23px] font-semibold text-ink">
            {titleFor(set)}
          </h2>
          <p className="text-[13px] leading-[18px] text-muted">{subFor(set)}</p>
        </div>
        <SetStatusBadge status={saved.status} className="shrink-0" />
      </div>

      <ol aria-label="Questions">
        {questions.map((question, i) => (
          <QuestionItem
            key={`${set.id}-${question.id}`}
            number={i + 1}
            question={question}
            edited={question.edited}
            editable={!sent}
            onSave={(edit) => onSaveEdit(question.id, edit)}
          />
        ))}
      </ol>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line bg-canvas px-5 py-4 sm:px-6">
        <p aria-live="polite" className="max-w-[420px] min-w-0 flex-1 basis-[240px] text-xs leading-[17px] text-muted">
          {noteFor(set, saved)}
        </p>
        {!sent && (
          <div className="flex flex-wrap items-center gap-2.5">
            {saved.status === "draft" && (
              <Button variant="secondary" icon={CircleCheck} onClick={onApprove}>
                Approve
              </Button>
            )}
            <Button icon={Send} onClick={onSend} disabled={saved.status !== "approved"}>
              Send to {set.recipient}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
});
