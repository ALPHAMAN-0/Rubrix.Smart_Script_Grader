"use client";

import { useState } from "react";
import { CircleCheck, ImageOff, Loader, Search, TriangleAlert, UserSearch } from "lucide-react";
import { ToneBadge, type Tone } from "@/components/dashboard/ToneBadge";
import { uploadBatch, type UploadedScript } from "@/data/demo";
import { BATCH_PAGE_SIZE, attentionCount, formatRoll, matchesQuery, progressCount, readyCount } from "@/data/upload";
import { cn } from "@/lib/cn";

function statusBadge(script: UploadedScript): { tone: Tone; icon: typeof CircleCheck } {
  if (script.group === "ready") return { tone: "ok", icon: CircleCheck };
  if (script.group === "progress") return { tone: "neutral", icon: Loader };
  return { tone: "warn", icon: script.roll === null ? UserSearch : ImageOff };
}

/*
 * A table while the card is 44rem or wider; on narrow cards each script
 * becomes a stacked row and the column headers stay for screen readers only.
 */
const ROW =
  "flex flex-wrap items-center gap-x-4 gap-y-2 px-5 @min-[44rem]:grid @min-[44rem]:grid-cols-[minmax(170px,1fr)_52px_minmax(0,176px)_minmax(0,128px)_minmax(160px,190px)] @min-[44rem]:gap-0";
const HEAD = "text-xs leading-4 font-semibold text-muted";
const CELL_TEXT = "text-[13px] leading-[18px] text-ink-2";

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

function BatchRow({ script }: { script: UploadedScript }) {
  const badge = statusBadge(script);
  const blurry = script.group === "attention" && script.roll !== null;
  const unread = script.read === "—";
  return (
    <div role="row" className={cn(ROW, "border-b border-line py-3 last:border-b-0 @min-[44rem]:min-h-[57.5px] @min-[44rem]:py-2")}>
      <div role="cell" className="flex w-full min-w-0 items-center gap-3 @min-[44rem]:w-auto @min-[44rem]:pr-3">
        <ScriptThumb />
        <span className="flex min-w-0 flex-col">
          <span
            data-name
            className={cn("text-sm leading-[19px] font-semibold", script.roll === null ? "text-muted" : "text-ink")}
          >
            {script.name}
          </span>
          <span className="font-mono text-[11px] leading-[15px] text-muted">{formatRoll(script.roll)}</span>
        </span>
      </div>
      <div role="cell" className="font-mono text-[13px] text-ink-2 @max-[44rem]:order-2">
        {script.pages}
        <span aria-hidden="true" className="font-ui text-muted @min-[44rem]:hidden">
          {" "}
          pages
        </span>
      </div>
      <div
        role="cell"
        className={cn(CELL_TEXT, "@max-[44rem]:order-3 @min-[44rem]:pr-3", blurry && "font-semibold text-warn-text")}
      >
        {script.cleanup}
      </div>
      <div role="cell" className={cn(CELL_TEXT, "@max-[44rem]:order-4", unread && "text-muted @max-[44rem]:hidden")}>
        {script.read}
      </div>
      <div role="cell" className="@max-[44rem]:order-1">
        <ToneBadge tone={badge.tone} icon={badge.icon}>
          {script.status}
        </ToneBadge>
      </div>
    </div>
  );
}

/** "This batch": every uploaded script, searchable, 8 to a page. */
export function BatchTable() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const matches = uploadBatch.filter((script) => matchesQuery(script, query));
  const pageCount = Math.max(1, Math.ceil(matches.length / BATCH_PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const rows = matches.slice((current - 1) * BATCH_PAGE_SIZE, current * BATCH_PAGE_SIZE);

  return (
    <section aria-labelledby="batch-title" className="@container min-w-0 overflow-hidden rounded-[12px] border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h2 id="batch-title" className="text-base leading-[21px] font-semibold text-ink">
            This batch
          </h2>
          <ToneBadge tone="ok" icon={CircleCheck}>
            {readyCount} ready
          </ToneBadge>
          <ToneBadge tone="neutral" icon={Loader}>
            {progressCount} in progress
          </ToneBadge>
          <ToneBadge tone="warn" icon={TriangleAlert}>
            {attentionCount} need you
          </ToneBadge>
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
          {rows.length > 0 ? (
            rows.map((script) => <BatchRow key={`${script.name}-${script.roll}`} script={script} />)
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
          Showing {rows.length} of {uploadBatch.length} scripts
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
