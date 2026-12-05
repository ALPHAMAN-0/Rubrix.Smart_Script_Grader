"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Crop, ScanText, Sun, TriangleAlert, ZoomIn, ZoomOut, type LucideIcon } from "lucide-react";
import { ScriptSheet, SCRIPT_PAGE, type PageNumber } from "@/components/script/ScriptSheet";
import { Segmented } from "@/components/ui/Segmented";
import { examQuestion, type QuestionMarks } from "@/data/exam-content";
import { cleanupStepsFor, scriptPages, zoomSteps, type CleanupIcon } from "@/data/review";
import { doubtfulWordBox } from "@/data/script-pages";
import { cn } from "@/lib/cn";

type View = "scan" | "photo";

const VIEWS = [
  { value: "scan", label: "Cleaned scan" },
  { value: "photo", label: "Original photo" },
] as const;

const CLEANUP_ICONS: Record<CleanupIcon, LucideIcon> = { crop: Crop, sun: Sun, scan: ScanText, warn: TriangleAlert };

/** Sheet units, as in ScriptSheet: 1su is 1/560 of the sheet's width. */
const su = (n: number) => `calc(var(--su) * ${n})`;
const SHEET_UNITS = { "--su": `calc(100cqw / ${SCRIPT_PAGE.width})` } as CSSProperties;

// The raw phone photo: the same page, a little turned, warm and unevenly lit, on a desk.
const PHOTO_DESK = "linear-gradient(155deg, #c3b6a2 0%, #a89a85 55%, #8a7d6a 100%)";
const PHOTO_PAGE: CSSProperties = {
  transform: "scale(0.9) rotate(-1.6deg)",
  filter: "sepia(0.32) saturate(0.82) brightness(0.95) contrast(0.9)",
};
const PHOTO_LIGHT = [
  "radial-gradient(120% 90% at 18% 12%, rgba(255, 246, 225, 0.22) 0%, rgba(255, 246, 225, 0) 45%)",
  "radial-gradient(70% 60% at 100% 100%, rgba(38, 26, 12, 0.42) 0%, rgba(38, 26, 12, 0) 70%)",
  "linear-gradient(100deg, rgba(38, 26, 12, 0) 55%, rgba(38, 26, 12, 0.16) 100%)",
].join(", ");

const toolButton =
  "grid size-7 shrink-0 place-items-center rounded-sm text-ink-2 transition-colors hover:bg-sunken hover:text-ink disabled:cursor-not-allowed disabled:text-line-strong disabled:hover:bg-transparent max-md:size-11";

interface ScriptViewerProps {
  /** The open question: its answer is in focus whenever it is on the page shown. */
  question: number;
  /** The page on screen. */
  page: PageNumber;
  onPageChange: (page: PageNumber) => void;
  /** Live marks by question: the red margin totals and point marks follow them. */
  marks: Readonly<QuestionMarks>;
  /** Ring the word Rubrix is unsure of, when it is on the page shown. */
  showDoubt: boolean;
  className?: string;
}

/** The scanned pages with their toolbar: pages, scan or photo, red-pen layer and zoom. */
export function ScriptViewer({ question, page, onPageChange, marks, showDoubt, className }: ScriptViewerProps) {
  const headingId = useId();
  const [view, setView] = useState<View>("scan");
  const [showMarks, setShowMarks] = useState(true);
  const [zoomIndex, setZoomIndex] = useState<number>(zoomSteps.indexOf(100));
  const ringRef = useRef<HTMLSpanElement>(null);
  const pageAreaRef = useRef<HTMLDivElement>(null);
  const zoom = zoomSteps[zoomIndex];
  const photo = view === "photo";
  const q = examQuestion(question);
  // The open answer is in focus on its own pages; any other page shows every answer on it.
  const focus = q.pages.includes(page) ? question : undefined;
  const box = doubtfulWordBox(question);
  const ring = showDoubt && box?.page === page ? box : null;

  // A newly picked page starts at its top (the ring below may then scroll to its word).
  useEffect(() => {
    if (pageAreaRef.current) pageAreaRef.current.scrollTop = 0;
  }, [page]);

  useEffect(() => {
    if (!ring) return;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    ringRef.current?.scrollIntoView?.({ block: "center", behavior: still ? "auto" : "smooth" });
  }, [ring]);

  return (
    <section aria-labelledby={headingId} className={cn("flex flex-col", className)}>
      <h2 id={headingId} className="sr-only">
        Script, page {page}
      </h2>
      <div className="flex min-h-[52px] shrink-0 flex-wrap items-center justify-between gap-x-5 gap-y-2 border-b border-line px-4 py-2.5 md:px-5">
        <div role="group" aria-label="Script pages" className="flex items-center gap-1.5">
          <span aria-hidden="true" className="mr-0.5 text-xs text-muted">
            Page
          </span>
          {scriptPages.map((n) => {
            const current = n === page;
            return (
              <button
                key={n}
                type="button"
                aria-label={`Page ${n}`}
                aria-current={current ? "page" : undefined}
                onClick={() => onPageChange(n as PageNumber)}
                className={cn(
                  "grid size-7 place-items-center rounded-sm text-xs font-semibold transition-colors max-md:size-11",
                  current ? "bg-ink text-white" : "bg-surface text-ink-2 ring-1 ring-inset ring-line hover:text-ink hover:ring-line-strong",
                )}
              >
                {n}
              </button>
            );
          })}
        </div>

        <Segmented label="Script view" options={VIEWS} value={view} onChange={setView} />

        <button
          type="button"
          role="switch"
          aria-checked={showMarks}
          onClick={() => setShowMarks((on) => !on)}
          className="group flex items-center gap-2 rounded-sm max-md:min-h-11"
        >
          <span
            aria-hidden="true"
            className={cn("flex h-[18px] w-[30px] items-center rounded-full p-0.5 transition-colors", showMarks ? "bg-pen" : "bg-line-strong")}
          >
            <span className={cn("size-3.5 rounded-full bg-white shadow-chip transition-transform", showMarks && "translate-x-3")} />
          </span>
          <span className="text-xs leading-[17px] font-semibold text-ink">Rubrix marks</span>
        </button>

        <div role="group" aria-label="Zoom" className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Zoom out"
            disabled={zoomIndex === 0}
            onClick={() => setZoomIndex((i) => i - 1)}
            className={toolButton}
          >
            <ZoomOut aria-hidden="true" size={16} />
          </button>
          <output aria-live="polite" className="w-9 text-center font-mono text-xs text-ink-2 tabular-nums">
            {zoom}%
          </output>
          <button
            type="button"
            aria-label="Zoom in"
            disabled={zoomIndex === zoomSteps.length - 1}
            onClick={() => setZoomIndex((i) => i + 1)}
            className={toolButton}
          >
            <ZoomIn aria-hidden="true" size={16} />
          </button>
        </div>
      </div>

      <div ref={pageAreaRef} className="flex flex-col gap-3.5 px-4 py-[22px] max-lg:overflow-x-auto md:px-6 lg:min-h-0 lg:flex-1 lg:overflow-auto">
        <div className="mx-auto shrink-0" style={{ width: `calc(min(${SCRIPT_PAGE.width}px, 100%) * ${zoom / 100})` }}>
          <div
            data-view={view}
            className={cn("relative transition-[border-radius]", photo && "overflow-hidden rounded-[4px] shadow-sheet")}
            style={photo ? { background: PHOTO_DESK } : undefined}
          >
            <div className="relative @container transition-[transform,filter] duration-300" style={photo ? PHOTO_PAGE : undefined}>
              <ScriptSheet
                key={page}
                page={page}
                focus={focus}
                lines={focus === undefined ? undefined : "page"}
                marks={marks}
                showMarks={showMarks}
                animate
              />
              {ring && (
                <span
                  ref={ringRef}
                  role="img"
                  aria-label={`Rubrix is unsure of this word: ${q.doubtfulWord?.word}`}
                  className="pointer-events-none absolute"
                  style={{
                    ...SHEET_UNITS,
                    left: su(ring.left),
                    top: su(ring.top),
                    width: su(ring.width),
                    height: su(ring.height),
                  }}
                >
                  <span aria-hidden="true" className="absolute inset-0 rounded-[50%] border-2 border-warn motion-safe:animate-ping" />
                  <span aria-hidden="true" className="absolute inset-0 rounded-[50%] border-2 border-warn bg-warn/10" />
                </span>
              )}
            </div>
            {photo && <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: PHOTO_LIGHT }} />}
          </div>
        </div>

        <ul
          aria-label="Photo cleanup"
          className="mx-auto flex w-fit max-w-full shrink-0 flex-wrap items-center justify-center gap-x-4 gap-y-1.5 rounded-[8px] bg-surface px-3.5 py-2 ring-1 ring-line ring-inset"
        >
          {cleanupStepsFor(question).map((step) => {
            const Icon = CLEANUP_ICONS[step.icon];
            const warn = step.icon === "warn";
            return (
              <li
                key={step.label}
                className={cn("flex items-center gap-1.5 text-xs leading-[17px]", warn ? "font-semibold text-warn-text" : "font-medium text-ink-2")}
              >
                <Icon aria-hidden="true" size={14} className={warn ? "text-warn" : "text-ink-2"} />
                {step.label}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
