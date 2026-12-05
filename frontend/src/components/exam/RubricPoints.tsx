"use client";

import { Plus, X } from "lucide-react";
import { useId, useState } from "react";
import { MarkStepper } from "@/components/ui/MarkStepper";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { q3Rubric } from "@/data/demo";
import { formatMark, sumBy } from "@/lib/marks";
import { cn } from "@/lib/cn";

interface EditablePoint {
  key: string;
  title: string;
  acceptWords: readonly string[];
  marks: number;
  /** Added on this screen: its words and wording are typed in. */
  added: boolean;
}

const BANGLA = /[ঀ-৿]/;
const chip = "rounded-sm bg-sunken px-[9px] py-[3px] text-xs leading-[17px] font-medium text-ink-2 @[40rem]:whitespace-nowrap";
const ROW_GRID =
  "grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-x-0 gap-y-2 px-3.5 @[40rem]:grid-cols-[36px_minmax(0,1fr)_280px_116px]";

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
  /** The question's marks: the points must add up to this. */
  marks: number;
}

/** The rubric for question 3: what earns each mark, the words to accept and the marks per point. */
export function RubricPoints({ marks }: RubricPointsProps) {
  const headingId = useId();
  const [points, setPoints] = useState<EditablePoint[]>(() =>
    q3Rubric.map((p) => ({ key: `p${p.id}`, title: p.title, acceptWords: p.acceptWords, marks: p.max, added: false })),
  );
  const [nextKey, setNextKey] = useState(1);
  const split = sumBy(points, (p) => p.marks);
  const balanced = split === marks;

  const update = (key: string, change: Partial<EditablePoint>) =>
    setPoints((all) => all.map((p) => (p.key === key ? { ...p, ...change } : p)));

  const addPoint = () => {
    setPoints((all) => [...all, { key: `new${nextKey}`, title: "", acceptWords: [], marks: 0, added: true }]);
    setNextKey((k) => k + 1);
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
            const name = point.added ? `rubric point ${n}` : point.title;
            return (
              <li key={point.key} className={cn(ROW_GRID, "min-h-[63.5px] border-b border-line py-3")}>
                <span
                  aria-hidden="true"
                  className="grid size-5 place-items-center rounded-full bg-pen text-[11px] leading-[11px] font-bold text-white"
                >
                  {n}
                </span>

                <div className="col-span-2 flex min-w-0 items-center gap-2 @[40rem]:col-span-1 @[40rem]:pr-4">
                  {point.added ? (
                    <>
                      <input
                        // The row was just added by this click, so its first field takes focus.
                        autoFocus
                        aria-label={`What earns the marks, point ${n}`}
                        placeholder="What earns the marks"
                        value={point.title}
                        onChange={(e) => update(point.key, { title: e.target.value })}
                        className="h-9 min-w-0 flex-1 rounded-[8px] bg-surface px-3 text-sm text-ink ring-1 ring-line-strong ring-inset placeholder:text-muted max-md:h-11"
                      />
                      <button
                        type="button"
                        aria-label={`Remove rubric point ${n}`}
                        onClick={() => setPoints((all) => all.filter((p) => p.key !== point.key))}
                        className="grid size-8 shrink-0 place-items-center rounded-sm text-muted transition-colors hover:bg-sunken hover:text-ink max-md:size-11"
                      >
                        <X aria-hidden="true" size={16} />
                      </button>
                    </>
                  ) : (
                    <p className="text-sm leading-5 font-medium text-ink">{point.title}</p>
                  )}
                </div>

                <div className="col-span-2 col-start-2 min-w-0 @[22rem]:col-span-1 @[22rem]:pr-3 @[40rem]:col-start-3 @[40rem]:pr-0">
                  {point.added ? (
                    <input
                      aria-label={`Also accept these words, point ${n}`}
                      placeholder="Words, separated by commas"
                      value={point.acceptWords.join(",")}
                      onChange={(e) => update(point.key, { acceptWords: e.target.value.split(",") })}
                      className="h-9 w-full rounded-[8px] bg-surface px-3 text-[13px] text-ink ring-1 ring-line-strong ring-inset placeholder:text-muted max-md:h-11"
                    />
                  ) : (
                    <AcceptWords words={point.acceptWords} />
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
                  onChange={(value) => update(point.key, { marks: value })}
                  // Narrow cards stack wording, words and marks; wider ones put the marks beside the words.
                  className="col-start-3 row-start-3 @[22rem]:row-start-2 @[40rem]:col-start-4 @[40rem]:row-start-1"
                />
              </li>
            );
          })}
        </ol>

        <button
          type="button"
          onClick={addPoint}
          className="flex h-12 w-full items-center gap-2 px-3.5 text-[13px] leading-[17px] font-semibold text-ink transition-colors hover:bg-canvas"
        >
          <Plus aria-hidden="true" size={16} />
          Add rubric point
        </button>
      </div>
    </section>
  );
}
