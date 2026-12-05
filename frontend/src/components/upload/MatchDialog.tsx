"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Search, UserCheck, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { sectionA } from "@/data/demo";
import { formatRoll, matchesQuery, type BatchRow, type RosterStudent } from "@/data/upload";
import { cn } from "@/lib/cn";

/** Page 1 of the script, drawn: ruled lines and an empty roll box. Decorative. */
function PagePreview() {
  return (
    <div aria-hidden="true" className="flex w-[150px] shrink-0 flex-col gap-2 max-sm:hidden">
      <div className="flex h-[200px] flex-col gap-[9px] rounded-[4px] bg-white px-3 py-3.5 ring-1 ring-line-strong ring-inset">
        <span className="inline-flex items-center gap-1.5 self-start rounded-[3px] border border-dashed border-warn px-1.5 py-1">
          <span className="text-[10px] leading-3 text-muted">Roll</span>
          <span className="font-mono text-[11px] leading-3 font-semibold text-warn-text">?</span>
        </span>
        {[110, 126, 96, 120, 84, 118, 100, 70, 112, 90].map((width, i) => (
          <span key={i} className="h-0.5 rounded-[1px] bg-[#aeb9d6]" style={{ width: `${(width / 126) * 100}%` }} />
        ))}
      </div>
      <p className="text-xs leading-4 text-muted">Page 1 · no roll number</p>
    </div>
  );
}

function MatchForm({
  script,
  students,
  titleId,
  onMatch,
  onCancel,
}: {
  script: BatchRow;
  students: readonly RosterStudent[];
  titleId: string;
  onMatch: (roll: number) => void;
  onCancel: () => void;
}) {
  const [query, setQuery] = useState("");
  const [roll, setRoll] = useState<number | null>(null);
  const chosen = students.find((student) => student.roll === roll);
  const shown = students.filter((student) => matchesQuery(student, query));
  const countText = `${students.length} ${students.length === 1 ? "student" : "students"} in ${sectionA.label} ${
    students.length === 1 ? "has" : "have"
  } no script yet`;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (chosen) onMatch(chosen.roll);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 id={titleId} className="text-lg leading-[23px] font-semibold text-ink">
            Match this script to a student
          </h2>
          <p className="text-[13px] leading-[19px] text-muted">
            {script.name} · {script.pages} {script.pages === 1 ? "page" : "pages"}. No roll number could be read on page 1, so pick the
            student who wrote it.
          </p>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={onCancel}
          className="grid size-8 shrink-0 place-items-center rounded-full text-ink-2 transition-colors hover:bg-sunken max-md:size-11"
        >
          <X aria-hidden="true" size={18} />
        </button>
      </div>

      <div className="flex gap-5">
        <PagePreview />
        <div className="flex min-w-0 flex-1 flex-col gap-2.5">
          <label className="flex h-9 items-center gap-2 rounded-[8px] px-2.5 ring-1 ring-line-strong ring-inset has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky max-md:h-11">
            <Search aria-hidden="true" size={14} strokeWidth={2} className="shrink-0 text-muted" />
            <span className="sr-only">Find a student or roll</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a student or roll"
              className="min-w-0 flex-1 bg-transparent text-[13px] leading-[17px] text-ink placeholder:text-muted focus-visible:outline-none"
            />
          </label>
          <p className="text-xs leading-4 font-semibold text-ink-2">{countText}</p>
          <fieldset className="min-w-0">
            <legend className="sr-only">Students without a script</legend>
            <div className="h-[232px] overflow-y-auto rounded-[10px] ring-1 ring-line ring-inset">
              {shown.length === 0 ? (
                <p className="px-3 py-4 text-[13px] leading-[18px] text-muted">No student without a script matches “{query.trim()}”.</p>
              ) : (
                shown.map((student) => {
                  const selected = student.roll === roll;
                  return (
                    <label
                      key={student.roll}
                      className={cn(
                        "flex min-h-[42px] cursor-pointer items-center gap-2.5 border-b border-line px-3 last:border-b-0 has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-sky max-md:min-h-11",
                        selected ? "bg-sky-soft" : "hover:bg-canvas",
                      )}
                    >
                      <input
                        type="radio"
                        name="match-student"
                        aria-label={`${student.name}, ${formatRoll(student.roll)}`}
                        value={student.roll}
                        checked={selected}
                        onChange={() => setRoll(student.roll)}
                        className="size-4 shrink-0 accent-ink"
                      />
                      <span className={cn("min-w-0 flex-1 text-sm leading-5 text-ink", selected ? "font-semibold" : "font-medium")}>
                        {student.name}
                      </span>
                      <span className="font-mono text-xs text-muted">{formatRoll(student.roll)}</span>
                    </label>
                  );
                })
              )}
            </div>
          </fieldset>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2.5 border-t border-line pt-4">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" icon={UserCheck} disabled={!chosen}>
          {chosen ? `Match to ${chosen.name}` : "Match student"}
        </Button>
      </div>
    </form>
  );
}

/** 04b: pick the student who wrote a script that has no readable roll number. */
export function MatchDialog({
  script,
  students,
  onMatch,
  onClose,
}: {
  /** The script to match; null keeps the dialog closed. */
  script: BatchRow | null;
  students: readonly RosterStudent[];
  onMatch: (roll: number) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const open = script !== null;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto max-h-[calc(100vh-24px)] w-[600px] max-w-[calc(100vw-24px)] overflow-y-auto rounded-[16px] bg-surface p-5 text-ink shadow-float backdrop:bg-ink/60 sm:p-6"
    >
      {script && (
        <MatchForm
          key={script.id}
          script={script}
          students={students}
          titleId={titleId}
          onMatch={onMatch}
          onCancel={() => dialog.current?.close()}
        />
      )}
    </dialog>
  );
}
