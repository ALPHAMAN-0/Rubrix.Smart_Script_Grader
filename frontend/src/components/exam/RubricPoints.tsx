"use client";

import { Check, Pencil, Plus, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { MarkStepper } from "@/components/ui/MarkStepper";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { splitWords, type DraftPoint } from "@/data/exam";
import { formatMark, sumBy } from "@/lib/marks";
import { cn } from "@/lib/cn";

const BANGLA = /[ঀ-৿]/;
const chip = "rounded-sm bg-sunken px-[9px] py-[3px] text-xs leading-[17px] font-medium text-ink-2 @[40rem]:whitespace-nowrap";
const ROW_GRID =
  "grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-x-0 gap-y-2 px-3.5 @[40rem]:grid-cols-[36px_minmax(0,1fr)_280px_116px]";
const field = "w-full rounded-[8px] bg-surface px-3 text-ink ring-1 ring-line-strong ring-inset placeholder:text-muted max-md:h-11";
const iconButton = "grid size-9 shrink-0 place-items-center rounded-[8px] transition-colors max-md:size-11";

/** Shows the first word (or both, when there are two) and a "+N" chip that opens the rest. */
function AcceptWords({ words }: { words: readonly string[] }) {
  const [open, setOpen] = useState(false);
  const folds = words.length > 2;
  const shown = folds && !open ? words.slice(0, 1) : words;
  const hidden = words.length - 1;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <ul aria-label="Also accept these words" className="flex flex-wrap gap-1.5">
        {shown.map((word) => (
          <li key={word} lang={BANGLA.test(word) ? "bn" : undefined} className={chip}>
            {word}
          </li>
        ))}
      </ul>
      {folds && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={cn(chip, "transition-colors hover:bg-line max-md:min-h-11")}
        >
          {open ? (
            "Fewer words"
          ) : (
            <>
              <span aria-hidden="true">+{hidden}</span>
              <span className="sr-only">+{hidden} more words</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}

interface RubricPointsProps {
  points: readonly DraftPoint[];
  /** The question's marks: the points must add up to this. */
  marks: number;
  /** The id the next added point will get, so it opens ready to type in. */
  nextPointId: string;
  onChange: (points: DraftPoint[]) => void;
  onAdd: () => void;
}

const isBlank = (p: DraftPoint) => !p.title.trim() && !p.words.trim();

/** The rubric: what earns each mark, the words to look for and the marks per point. Every point can be edited. */
export function RubricPoints({ points, marks, nextPointId, onChange, onAdd }: RubricPointsProps) {
  const headingId = useId();
  // Points open for editing; a blank point (a new question's first one) starts open.
  const [editing, setEditing] = useState<ReadonlySet<string>>(() => new Set(points.filter(isBlank).map((p) => p.id)));
  // The point whose first field, or whose Edit button, should take focus when it appears.
  const [focus, setFocus] = useState<{ id: string; on: "field" | "edit" } | null>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const split = sumBy(points, (p) => p.marks);
  const balanced = split === marks;

  const update = (id: string, change: Partial<DraftPoint>) => onChange(points.map((p) => (p.id === id ? { ...p, ...change } : p)));
  const setOpen = (id: string, open: boolean) => {
    setEditing((all) => {
      const next = new Set(all);
      if (open) next.add(id);
      else next.delete(id);
      return next;
    });
    setFocus({ id, on: open ? "field" : "edit" });
  };
  const remove = (id: string) => {
    onChange(points.filter((p) => p.id !== id));
    addRef.current?.focus();
  };
  const add = () => {
    setOpen(nextPointId, true);
    onAdd();
  };

  return (
    <section aria-labelledby={headingId} className="@container flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-0.5">
          <h3 id={headingId} className="text-[13px] leading-[17px] font-semibold text-ink">
            Rubric points
          </h3>
          <p className="text-xs leading-4 text-muted">Split the marks into points Rubrix can check one by one.</p>
        </div>
        <span aria-live="polite">
          <StatusBadge status={balanced ? "approved" : "review"}>
            {formatMark(split)} of {formatMark(marks)} marks split
          </StatusBadge>
        </span>
      </div>

      <div className="overflow-hidden rounded-md ring-1 ring-line ring-inset">
        <div
          aria-hidden="true"
          className={cn(
            ROW_GRID,
            "hidden h-[35.5px] border-b border-line bg-canvas text-xs leading-4 font-semibold text-muted @[40rem]:grid",
          )}
        >
          <span>#</span>
          <span>What earns the marks</span>
          <span>Also accept these words</span>
          <span className="text-right">Marks</span>
        </div>

        <ol aria-labelledby={headingId}>
          {points.map((point, i) => {
            const n = i + 1;
            const open = editing.has(point.id);
            const words = splitWords(point.words);
            const name = open || !point.title.trim() ? `rubric point ${n}` : point.title;
            return (
              <li key={point.id} className={cn(ROW_GRID, "min-h-[63.5px] border-b border-line py-3")}>
                <span
                  aria-hidden="true"
                  className="grid size-5 place-items-center rounded-full bg-pen text-[11px] leading-[11px] font-bold text-white"
                >
                  {n}
                </span>

                <div className="col-span-2 flex min-w-0 items-center gap-2 @[40rem]:col-span-1 @[40rem]:pr-4">
                  {open ? (
                    <>
                      <input
                        // Focus moves into the row the teacher just opened or added.
                        autoFocus={focus?.id === point.id && focus.on === "field"}
                        aria-label={`What earns the marks, point ${n}`}
                        placeholder="What earns the marks"
                        value={point.title}
                        onChange={(e) => update(point.id, { title: e.target.value })}
                        className={cn(field, "h-9 min-w-0 flex-1 text-sm")}
                      />
                      <button
                        type="button"
                        aria-label={`Done editing point ${n}`}
                        onClick={() => setOpen(point.id, false)}
                        className={cn(iconButton, "bg-ink text-white hover:bg-ink-2")}
                      >
                        <Check aria-hidden="true" size={16} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove rubric point ${n}`}
                        onClick={() => remove(point.id)}
                        className={cn(iconButton, "text-muted ring-1 ring-line-strong ring-inset hover:bg-sunken hover:text-ink")}
                      >
                        <X aria-hidden="true" size={16} />
                      </button>
                    </>
                  ) : (
                    <>
                      <p className={cn("min-w-0 flex-1 text-sm leading-5 font-medium", point.title.trim() ? "text-ink" : "text-muted italic")}>
                        {point.title.trim() || "No wording yet"}
                      </p>
                      <button
                        type="button"
                        aria-label={`Edit point ${n}`}
                        autoFocus={focus?.id === point.id && focus.on === "edit"}
                        onClick={() => setOpen(point.id, true)}
                        className="grid size-7 shrink-0 place-items-center rounded-sm text-muted transition-colors hover:bg-sunken hover:text-ink max-md:size-11"
                      >
                        <Pencil aria-hidden="true" size={14} />
                      </button>
                    </>
                  )}
                </div>

                <div className="col-span-2 col-start-2 flex min-w-0 flex-col gap-1.5 @[22rem]:col-span-1 @[22rem]:pr-3 @[40rem]:col-start-3 @[40rem]:pr-0">
                  {open ? (
                    <>
                      <input
                        aria-label={`Also accept these words, point ${n}`}
                        placeholder="Words, separated by commas"
                        value={point.words}
                        onChange={(e) => update(point.id, { words: e.target.value })}
                        className={cn(field, "h-9 text-[13px]")}
                      />
                      <label className="flex cursor-pointer items-center gap-2 text-xs leading-4 font-medium text-ink-2 max-md:min-h-11">
                        <input
                          type="checkbox"
                          checked={point.needsAll}
                          onChange={(e) => update(point.id, { needsAll: e.target.checked })}
                          className="size-4 shrink-0 cursor-pointer accent-ink"
                        />
                        Needs every word (some of them: half marks)
                      </label>
                    </>
                  ) : words.length > 0 ? (
                    <>
                      <AcceptWords words={words} />
                      {point.needsAll && <p className="text-[11px] leading-[14px] text-muted">Needs every word</p>}
                    </>
                  ) : (
                    <p className="text-xs leading-4 text-muted italic">No words yet</p>
                  )}
                </div>

                <span aria-hidden="true" className="col-start-2 row-start-3 text-xs leading-4 font-semibold text-muted @[22rem]:hidden">
                  Marks
                </span>
                <MarkStepper
                  label={name}
                  value={point.marks}
                  max={marks}
                  allowHalf={false}
                  showMax={false}
                  onChange={(value) => update(point.id, { marks: value })}
                  // Narrow cards stack wording, words and marks; wider ones put the marks beside the words.
                  className="col-start-3 row-start-3 @[22rem]:row-start-2 @[40rem]:col-start-4 @[40rem]:row-start-1"
                />
              </li>
            );
          })}
        </ol>

        <button
          ref={addRef}
          type="button"
          onClick={add}
          className="flex h-12 w-full items-center gap-2 px-3.5 text-[13px] leading-[17px] font-semibold text-ink transition-colors hover:bg-canvas"
        >
          <Plus aria-hidden="true" size={16} />
          Add rubric point
        </button>
      </div>
    </section>
  );
}
