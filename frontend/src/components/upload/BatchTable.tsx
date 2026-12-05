"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Camera,
  CircleCheck,
  ClipboardCheck,
  Clock,
  ImageOff,
  Loader,
  Search,
  TriangleAlert,
  UserCheck,
  UserSearch,
  type LucideIcon,
} from "lucide-react";
import { ToneBadge, type Tone } from "@/components/dashboard/ToneBadge";
import { BATCH_PAGE_SIZE, batchSummary, formatClock, formatRoll, matchesQuery, type BatchRow } from "@/data/upload";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "./useMarkingRun";

/** A row to bring into view: a row id ("roll-9", "unmatched", "file-…") or "roll:N". */
export interface BatchFocus {
  key: string;
  block: ScrollLogicalPosition;
}

function isFocused(row: BatchRow, focus: BatchFocus): boolean {
  if (focus.key.startsWith("roll:")) return row.roll === Number(focus.key.slice(5));
  return row.id === focus.key;
}

function statusBadge(row: BatchRow): { tone: Tone; icon: LucideIcon } {
  if (row.group === "ready") return { tone: "ok", icon: CircleCheck };
  if (row.group === "marked") return { tone: "sky", icon: ClipboardCheck };
  if (row.group === "progress") return { tone: "neutral", icon: Loader };
  if (row.requestedAt) return { tone: "neutral", icon: Clock };
  return { tone: "warn", icon: row.roll === null ? UserSearch : ImageOff };
}

function rollLine(row: BatchRow): string {
  if (row.roll !== null) return row.matchedByYou ? `${formatRoll(row.roll)} · matched by you` : formatRoll(row.roll);
  return row.kind === "added" ? "No roll number yet" : formatRoll(null);
}

/*
 * A table while the card is 44rem or wider; on narrow cards each script
 * becomes a stacked row and the column headers stay for screen readers only.
 */
const ROW =
  "flex flex-wrap items-center gap-x-4 gap-y-2 px-5 @min-[44rem]:grid @min-[44rem]:grid-cols-[minmax(170px,1fr)_52px_minmax(0,176px)_minmax(0,128px)_minmax(160px,190px)] @min-[44rem]:gap-0";
const HEAD = "text-xs leading-4 font-semibold text-muted";
const CELL_TEXT = "text-[13px] leading-[18px] text-ink-2";
const ROW_ACTION =
  "link-draw inline-flex items-center gap-1 text-xs leading-4 font-bold text-ink max-md:min-h-11";

function ScriptThumb() {
  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-[30px] shrink-0 flex-col gap-[5px] rounded-[3px] bg-white px-[5px] py-[9px] ring-1 ring-line-strong ring-inset"
    >
      <span className="h-0.5 rounded-[1px] bg-[#aeb9d6]" />
      <span className="h-0.5 rounded-[1px] bg-[#aeb9d6]" />
      <span className="h-0.5 rounded-[1px] bg-line" />
    </span>
  );
}

function RowAction({ icon: Icon, onClick, children }: { icon: LucideIcon; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={ROW_ACTION}>
      <Icon aria-hidden="true" size={13} strokeWidth={2.2} className="shrink-0" />
      {children}
    </button>
  );
}

export interface BatchActions {
  onRequestPhoto: (roll: number) => void;
  onUndoRequest: (roll: number) => void;
  onMatch: (id: string) => void;
}

function BatchRowView({
  row,
  highlighted,
  rowRef,
  actions,
}: {
  row: BatchRow;
  highlighted: boolean;
  rowRef: (element: HTMLDivElement | null) => void;
  actions: BatchActions;
}) {
  const badge = statusBadge(row);
  const blurry = row.needsPhoto;
  const unread = row.read === "—";
  return (
    <div
      ref={rowRef}
      role="row"
      data-highlighted={highlighted || undefined}
      className={cn(
        ROW,
        "scroll-mt-24 border-b border-line py-3 transition-colors last:border-b-0 @min-[44rem]:min-h-[57.5px] @min-[44rem]:py-2",
        highlighted && "bg-sky-soft/60 shadow-[inset_3px_0_0_var(--color-sky)]",
      )}
    >
      <div role="cell" className="flex w-full min-w-0 items-center gap-3 @min-[44rem]:w-auto @min-[44rem]:pr-3">
        <ScriptThumb />
        <span className="flex min-w-0 flex-col">
          <span
            data-name
            className={cn("text-sm leading-[19px] font-semibold break-words", row.roll === null ? "text-muted" : "text-ink")}
          >
            {row.name}
          </span>
          <span className="font-mono text-[11px] leading-[15px] text-muted">{rollLine(row)}</span>
        </span>
      </div>
      <div role="cell" className="font-mono text-[13px] text-ink-2 @max-[44rem]:order-2">
        {row.pages}
        <span aria-hidden="true" className="font-ui text-muted @min-[44rem]:hidden">
          {" "}
          {row.pages === 1 ? "page" : "pages"}
        </span>
      </div>
      <div
        role="cell"
        className={cn(CELL_TEXT, "@max-[44rem]:order-3 @min-[44rem]:pr-3", blurry && "font-semibold text-warn-text")}
      >
        {row.cleanup}
      </div>
      <div role="cell" className={cn(CELL_TEXT, "@max-[44rem]:order-4", unread && "text-muted @max-[44rem]:hidden")}>
        {row.read}
      </div>
      <div
        role="cell"
        className="flex flex-col items-start gap-1.5 @max-[44rem]:order-1 @max-[44rem]:w-full @max-[44rem]:flex-row @max-[44rem]:flex-wrap @max-[44rem]:items-center @max-[44rem]:gap-x-3"
      >
        <ToneBadge tone={badge.tone} icon={badge.icon}>
          {row.status}
        </ToneBadge>
        {blurry && !row.requestedAt && row.roll !== null && (
          <RowAction icon={Camera} onClick={() => actions.onRequestPhoto(row.roll!)}>
            Ask for a clearer photo <span className="sr-only">from {row.name}</span>
          </RowAction>
        )}
        {row.requestedAt && row.roll !== null && (
          <p className="flex flex-wrap items-center gap-x-1.5 text-xs leading-4 text-muted">
            Asked at {formatClock(new Date(row.requestedAt))}
            <span aria-hidden="true">·</span>
            <button type="button" onClick={() => actions.onUndoRequest(row.roll!)} className={ROW_ACTION}>
              Undo <span className="sr-only">photo request for {row.name}</span>
            </button>
          </p>
        )}
        {row.canMatch && (
          <RowAction icon={UserCheck} onClick={() => actions.onMatch(row.id)}>
            Match student <span className="sr-only">for {row.name}</span>
          </RowAction>
        )}
      </div>
    </div>
  );
}

/** "This batch": every uploaded script, searchable, 8 to a page, with the teacher's actions. */
export function BatchTable({
  rows,
  focus,
  activeId,
  ...actions
}: {
  rows: readonly BatchRow[];
  /** A row to turn to, highlight and scroll into view (from ?roll=N or a new match). */
  focus: BatchFocus | null;
  /** The row the match dialog is open for. */
  activeId: string | null;
} & BatchActions) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const summary = batchSummary(rows);

  // Turn to the focused row's page once it is in the batch (adjusting state while rendering).
  const target = focus ? rows.find((row) => isFocused(row, focus)) : undefined;
  const [handled, setHandled] = useState<{ focus: BatchFocus | null; found: boolean }>({ focus: null, found: false });
  if (focus !== handled.focus || (target && !handled.found)) {
    setHandled({ focus, found: Boolean(target) });
    if (target) {
      setQuery("");
      setPage(Math.floor(rows.indexOf(target) / BATCH_PAGE_SIZE) + 1);
    }
  }

  const targetId = target?.id ?? null;
  useEffect(() => {
    if (!focus || !targetId) return;
    rowRefs.current.get(targetId)?.scrollIntoView?.({ block: focus.block, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [focus, targetId]);

  const matches = rows.filter((row) => matchesQuery(row, query));
  const pageCount = Math.max(1, Math.ceil(matches.length / BATCH_PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const shown = matches.slice((current - 1) * BATCH_PAGE_SIZE, current * BATCH_PAGE_SIZE);

  return (
    <section aria-labelledby="batch-title" className="@container min-w-0 overflow-hidden rounded-[12px] border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h2 id="batch-title" className="text-base leading-[21px] font-semibold text-ink">
            This batch
          </h2>
          <ToneBadge tone="ok" icon={CircleCheck}>
            {summary.ready} ready
          </ToneBadge>
          <ToneBadge tone="neutral" icon={Loader}>
            {summary.progress} in progress
          </ToneBadge>
          <ToneBadge tone="warn" icon={TriangleAlert}>
            {summary.attention} need you
          </ToneBadge>
          {summary.marked > 0 && (
            <ToneBadge tone="sky" icon={ClipboardCheck}>
              {summary.marked} marked
            </ToneBadge>
          )}
        </div>
        <label className="flex h-[34px] w-full items-center gap-2 rounded-[8px] px-2.5 ring-1 ring-line-strong ring-inset has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky max-md:h-11 sm:w-[220px]">
          <Search aria-hidden="true" size={14} strokeWidth={2} className="shrink-0 text-muted" />
          <span className="sr-only">Find a student or roll</span>
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Find a student or roll"
            className="min-w-0 flex-1 bg-transparent text-[13px] leading-[17px] text-ink placeholder:text-muted focus-visible:outline-none"
          />
        </label>
      </div>

      <div role="table" aria-labelledby="batch-title">
        <div role="rowgroup" className="@max-[44rem]:sr-only">
          <div role="row" className={cn(ROW, "h-[35px] border-y border-line bg-canvas")}>
            <span role="columnheader" className={HEAD}>
              Student
            </span>
            <span role="columnheader" className={HEAD}>
              Pages
            </span>
            <span role="columnheader" className={HEAD}>
              Image clean-up
            </span>
            <span role="columnheader" className={HEAD}>
              Handwriting read
            </span>
            <span role="columnheader" className={HEAD}>
              Status
            </span>
          </div>
        </div>
        <div role="rowgroup" className="border-t border-line @min-[44rem]:border-t-0">
          {shown.length > 0 ? (
            shown.map((row) => (
              <BatchRowView
                key={row.id}
                row={row}
                highlighted={row.id === targetId || row.id === activeId}
                actions={actions}
                rowRef={(element) => {
                  if (element) rowRefs.current.set(row.id, element);
                  else rowRefs.current.delete(row.id);
                }}
              />
            ))
          ) : (
            <div role="row" className="px-5 py-6">
              <div role="cell" className="text-[13px] leading-[18px] text-muted">
                No student or roll matches “{query.trim()}”.
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3">
        <p aria-live="polite" className="text-xs leading-4 text-muted">
          Showing {shown.length} of {summary.scripts} scripts
        </p>
        <nav aria-label="Batch pages" className="flex gap-1">
          {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => {
            const active = n === current;
            return (
              <button
                key={n}
                type="button"
                aria-label={`Page ${n}`}
                aria-current={active ? "page" : undefined}
                onClick={() => setPage(n)}
                className={cn(
                  "grid size-7 place-items-center rounded-sm text-xs font-semibold transition-colors max-md:size-11",
                  active ? "bg-ink text-white" : "text-ink-2 ring-1 ring-line ring-inset hover:bg-canvas hover:text-ink",
                )}
              >
                {n}
              </button>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
