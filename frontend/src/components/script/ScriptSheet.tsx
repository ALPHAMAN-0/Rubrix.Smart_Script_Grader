import { Check } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { nusrat, type RubricPoint } from "@/data/demo";
import { defaultMarks, examQuestion, examQuestions, type QuestionMarks } from "@/data/exam-content";
import { PAGE_GEOMETRY, focusWindow, scriptPage, type PageNumber, type PenMark } from "@/data/script-pages";
import { formatHandMark, sumBy, toBanglaDigits } from "@/lib/marks";
import { cn } from "@/lib/cn";

export { SCRIPT_PAGES, type PageNumber } from "@/data/script-pages";

/*
 * Nusrat's handwritten pages with the teacher's red pen (src/data/script-pages.ts).
 * Page 2 is the page drawn in "05 Script Review". Coordinates are the design's
 * pixels on a 560px wide page. `su` turns them into lengths that scale with the
 * sheet's width (see .sheet in globals.css).
 */
const su = (n: number) => `calc(var(--su) * ${n})`;

const PAGE_WIDTH = PAGE_GEOMETRY.width;
const PAGE_HEIGHT = PAGE_GEOMETRY.height;
const RULE_TOPS = Array.from({ length: PAGE_GEOMETRY.rules }, (_, i) => PAGE_GEOMETRY.firstRule + i * PAGE_GEOMETRY.ruleGap);

interface HandLine {
  top: number;
  text: string;
  /** Part of the next answer: shown faded on the full page only. */
  next?: boolean;
}

/** Round 1's page 2 lines (question 3, then question 4's start marked `next`). */
export const Q3_LINES: HandLine[] = scriptPage(2).lines.map(({ top, text, question }) =>
  question === 3 ? { top, text } : { top, text, next: true },
);

export interface ScriptSheetProps {
  /** Which of Nusrat's four pages to draw. Defaults to the focused answer's first page, else 2. */
  page?: PageNumber;
  /**
   * One question to show: the other answers' lines fade and their red pen is hidden.
   * Unless `cropTo` is set or `lines="page"`, the sheet is cropped to that answer.
   */
  focus?: number;
  /** Live marks per rubric point, by question (rubric order). Defaults to Rubrix's suggested marks. */
  marks?: Readonly<QuestionMarks>;
  /** The red pen layer: totals, ticks, notes and point marks. */
  showMarks?: boolean;
  /**
   * Round 1 shorthand for page 2 focused on question 3: "answer" crops to the answer
   * (430px), "page" draws the whole sheet. With `focus`, "page" turns the crop off.
   */
  lines?: "page" | "answer";
  /** Question 3's marks per rubric point; overrides `marks[3]`. */
  points?: readonly Pick<RubricPoint, "id" | "awarded">[];
  /** Crop the sheet to this many design pixels from the top. */
  cropTo?: number;
  /** Draw the red strokes in when the sheet first appears. */
  animate?: boolean;
  /** The amber flag on a word Rubrix could not read for sure: for the teacher only. */
  showDoubt?: boolean;
  /** Numerals for the red marks: Bangla on the student's Bangla screens. */
  digits?: "latin" | "bangla";
  /** Accessible name of the figure; defaults to an English description. */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

/** Round 1's drawing order: the total at 300ms, the tick at 500ms, then every 100ms from 650ms. */
const strokeDelay = (i: number) => [300, 500][i] ?? 450 + i * 100;
const pointDelay = (i: number) => 1000 + (i + 1) * 120;

export function ScriptSheet({
  page,
  focus,
  marks,
  showMarks = true,
  lines,
  points,
  cropTo,
  animate = false,
  showDoubt = true,
  digits = "latin",
  label,
  className,
  style,
}: ScriptSheetProps) {
  // Round 1 callers (no page or focus, or `lines`) get page 2 focused on question 3.
  const legacy = lines !== undefined || (page === undefined && focus === undefined);
  const focused = focus ?? (legacy ? 3 : undefined);
  const firstPage = examQuestions.find((q) => q.number === focus)?.page as PageNumber | undefined;
  const pageNumber: PageNumber = page ?? firstPage ?? 2;
  const sheet = scriptPage(pageNumber);

  const cropToAnswer = lines === "answer" || (focus !== undefined && lines === undefined);
  const answerWindow = cropToAnswer && focused !== undefined ? focusWindow(pageNumber, focused) : null;
  const view =
    cropTo !== undefined ? { top: 0, bottom: cropTo } : (answerWindow ?? { top: 0, bottom: PAGE_HEIGHT });
  const height = view.bottom - view.top;
  const y = (top: number) => su(top - view.top);
  const inView = (top: number) => top >= view.top && top < view.bottom;
  const isFocused = (question: number) => focused === undefined || question === focused;

  const liveMarks = (question: number): readonly number[] => {
    if (question === 3 && points) {
      return examQuestion(3).rubric.map((rp) => points.find((p) => p.id === rp.id)?.awarded ?? 0);
    }
    return marks?.[question] ?? defaultMarks[question] ?? [];
  };

  const draw = animate ? "pen-draw" : undefined;
  const num = (value: string | number) => (digits === "bangla" ? toBanglaDigits(value) : String(value));
  const delay = (ms: number) => (animate ? ({ "--pen-delay": `${ms}ms` } as CSSProperties) : {});
  const rotate = (deg = 0) => `rotate(${deg}deg)`;

  const visibleLines = sheet.lines.filter((l) => inView(l.top));
  const ballpoint = sheet.marks.filter(
    (m): m is Extract<PenMark, { kind: "underline" }> => m.kind === "underline" && m.ink === "ballpoint" && inView(m.top),
  );
  const pen = sheet.marks.filter(
    (m) =>
      !(m.kind === "underline" && m.ink === "ballpoint") &&
      isFocused(m.question) &&
      inView(m.top) &&
      (m.kind !== "doubt" || showDoubt),
  );

  let strokes = 0;
  let pointCount = 0;
  const penLayer: ReactNode[] = pen.map((m, i) => {
    const key = `${m.kind}-${m.question}-${i}`;
    switch (m.kind) {
      case "doubt":
        return (
          <span key={key}>
            <span
              aria-hidden="true"
              className="absolute border-b-2 border-dashed border-warn"
              style={{ left: su(m.left), top: y(m.top), width: su(m.width) }}
            />
            <span
              title="Rubrix is not sure of this word"
              className="absolute grid place-items-center rounded-full bg-warn font-ui font-bold text-white"
              style={{ left: su(m.markerLeft), top: y(m.markerTop), width: su(16), height: su(16), fontSize: su(11) }}
            >
              ?
            </span>
          </span>
        );
      case "total": {
        const total = sumBy(liveMarks(m.question), (v) => v);
        return (
          <div
            key={key}
            className={cn("absolute grid origin-top-left place-items-center", draw)}
            style={{ left: su(m.left), top: y(m.top), width: su(56), height: su(46), transform: rotate(m.rotate), ...delay(strokeDelay(strokes++)) }}
          >
            <span aria-hidden="true" className="absolute inset-0 rounded-[50%] border-pen" style={{ borderWidth: su(2) }} />
            {focused === undefined && <span className="sr-only">Question {m.question} total:</span>}
            <span className="relative font-pen font-bold text-pen" style={{ fontSize: su(28), lineHeight: su(28) }}>
              {num(formatHandMark(total))}
            </span>
          </div>
        );
      }
      case "tick":
        return (
          <Check
            key={key}
            aria-hidden="true"
            className={cn("absolute origin-top-left text-pen", draw)}
            strokeWidth={2.6}
            style={{ left: su(m.left), top: y(m.top), width: su(28), height: su(28), transform: rotate(m.rotate), ...delay(strokeDelay(strokes++)) }}
          />
        );
      case "underline":
        return (
          <span
            key={key}
            aria-hidden="true"
            className={cn("absolute origin-top-left bg-pen", draw)}
            style={{ left: su(m.left), top: y(m.top), width: su(m.width), height: su(2.2), transform: rotate(m.rotate), ...delay(strokeDelay(strokes++)) }}
          />
        );
      case "note":
        return (
          <span
            key={key}
            className={cn("absolute origin-top-left font-pen font-bold whitespace-nowrap text-pen", draw)}
            style={{ left: su(m.left), top: y(m.top), fontSize: su(26), transform: rotate(m.rotate), ...delay(strokeDelay(strokes++)) }}
          >
            {m.text}
          </span>
        );
      case "point": {
        const value = liveMarks(m.question)[m.point - 1] ?? 0;
        return (
          <span
            key={key}
            className={cn("absolute flex items-center", draw)}
            style={{ left: su(m.left ?? PAGE_GEOMETRY.pointX), top: y(m.top), gap: su(6), ...delay(pointDelay(pointCount++)) }}
          >
            <span
              aria-hidden="true"
              className="grid place-items-center rounded-full bg-pen font-ui font-bold text-white"
              style={{ width: su(18), height: su(18), fontSize: su(11) }}
            >
              {num(m.point)}
            </span>
            <span className="sr-only">{focused === undefined ? `Question ${m.question}, point ${m.point}:` : `Point ${m.point}:`}</span>
            <span className="font-pen font-bold text-pen" style={{ fontSize: su(28), lineHeight: su(28) }}>
              {`+${num(formatHandMark(value))}`}
            </span>
          </span>
        );
      }
    }
  });

  const name =
    focused === undefined
      ? `${nusrat.name}'s script, page ${pageNumber}`
      : `${nusrat.name}'s answer to question ${focused}, page ${pageNumber}`;

  return (
    <figure aria-label={label ?? name} className={cn("sheet m-0 w-full", className)} style={style}>
      <div
        className="sheet-page relative overflow-hidden rounded-[2px] bg-white shadow-sheet"
        style={{ height: su(height), maxWidth: "100%" }}
      >
        {/* Ruled paper */}
        <div aria-hidden="true">
          {RULE_TOPS.filter(inView).map((top) => (
            <span key={top} className="absolute inset-x-0 h-px bg-rule" style={{ top: y(top) }} />
          ))}
          <span className="absolute top-0 bottom-0 bg-margin" style={{ left: su(PAGE_GEOMETRY.marginX), width: su(1.5) }} />
          <span className="absolute font-ui text-faint" style={{ left: su(500), top: y(30), fontSize: su(11) }}>
            Page {pageNumber}
          </span>
        </div>

        {/* The student's handwriting: blue ballpoint */}
        <div lang="bn">
          {visibleLines.map((line) => (
            <p
              key={line.top}
              lang={line.lang === "en" ? "en" : undefined}
              className={cn(
                "absolute m-0",
                line.lang === "en" ? "font-hand-en" : "font-hand-bn",
                "font-medium whitespace-nowrap text-ballpoint",
                !isFocused(line.question) && "opacity-40",
              )}
              style={{ left: su(PAGE_GEOMETRY.textX), top: y(line.top), fontSize: su(22), lineHeight: su(31) }}
            >
              {line.text}
            </p>
          ))}
        </div>
        {ballpoint.map((m) => (
          <span
            key={`ballpoint-${m.top}-${m.left}`}
            aria-hidden="true"
            className={cn("absolute origin-top-left bg-ballpoint", !isFocused(m.question) && "opacity-40")}
            style={{ left: su(m.left), top: y(m.top), width: su(m.width), height: su(1.6), transform: rotate(m.rotate) }}
          />
        ))}

        {showMarks && <div data-layer="marks">{penLayer}</div>}
      </div>
    </figure>
  );
}

export const SCRIPT_PAGE = { width: PAGE_WIDTH, height: PAGE_HEIGHT } as const;
