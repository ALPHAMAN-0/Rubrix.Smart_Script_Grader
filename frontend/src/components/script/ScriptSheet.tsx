import { Check } from "lucide-react";
import type { CSSProperties } from "react";
import { nusrat, q3Rubric, type RubricPoint } from "@/data/demo";
import { formatHandMark, sumBy, toBanglaDigits } from "@/lib/marks";
import { cn } from "@/lib/cn";

/*
 * Nusrat's page 2, answer to question 3, as drawn in "05 Script Review".
 * Coordinates are the design's pixels on a 560px wide page. `su` turns them
 * into lengths that scale with the sheet's width (see .sheet in globals.css).
 */
const su = (n: number) => `calc(var(--su) * ${n})`;

const PAGE_WIDTH = 560;
const PAGE_HEIGHT = 744;

interface HandLine {
  top: number;
  text: string;
  /** Part of the next answer: shown faded on the full page only. */
  next?: boolean;
}

export const Q3_LINES: HandLine[] = [
  { top: 70, text: "৩। নিউটনের গতির দ্বিতীয় সূত্র :" },
  { top: 104, text: "বস্তুর ভরবেগের পরিবর্তনের হার তার উপর প্রযুক্ত" },
  { top: 138, text: "বলের সমানুপাতিক এবং বল যেদিকে ক্রিয়া করে" },
  { top: 172, text: "ভরবেগের পরিবর্তনও সেদিকে ঘটে।" },
  { top: 240, text: "অর্থাৎ , F = ma" },
  { top: 308, text: "উদাহরণ : খালি ঠেলাগাড়ি ঠেলতে কম বল লাগে," },
  { top: 342, text: "কিন্তু মালভর্তি ঠেলাগাড়ি ঠেলতে বেশি বল লাগে।" },
  { top: 478, text: "৪। (ক) ভরবেগ = ভর × বেগ", next: true },
  { top: 512, text: "p = mv ; একক kg m/s", next: true },
  { top: 546, text: "(খ) m = 2 kg , v = 5 m/s", next: true },
  { top: 580, text: "অতএব p = 2 × 5 = 10 kg m/s", next: true },
];

/** Where each rubric point's red mark sits, by point id. */
const POINT_MARK_TOP: Record<number, number> = { 1: 172, 2: 240, 3: 342 };

const RULE_TOPS = Array.from({ length: 19 }, (_, i) => 100 + i * 34);

interface ScriptSheetProps {
  /** The red pen layer: totals, ticks, notes and point marks. */
  showMarks?: boolean;
  /** "page" draws the whole sheet; "answer" stops after question 3. */
  lines?: "page" | "answer";
  /** Marks per rubric point; the margin total and point marks follow them. */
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

export function ScriptSheet({
  showMarks = true,
  lines = "page",
  points = q3Rubric,
  cropTo,
  animate = false,
  showDoubt = true,
  digits = "latin",
  label,
  className,
  style,
}: ScriptSheetProps) {
  const height = cropTo ?? (lines === "answer" ? 430 : PAGE_HEIGHT);
  const visible = Q3_LINES.filter((l) => lines === "page" || !l.next);
  const total = sumBy(points, (p) => p.awarded);
  const draw = animate ? "pen-draw" : undefined;
  const num = (value: string | number) => (digits === "bangla" ? toBanglaDigits(value) : String(value));
  const delay = (ms: number) => (animate ? ({ "--pen-delay": `${ms}ms` } as CSSProperties) : {});

  return (
    <figure
      aria-label={label ?? `${nusrat.name}'s answer to question 3, page 2`}
      className={cn("sheet m-0 w-full", className)}
      style={style}
    >
      <div
        className="sheet-page relative overflow-hidden rounded-[2px] bg-white shadow-sheet"
        style={{ height: su(height), maxWidth: "100%" }}
      >
        {/* Ruled paper */}
        <div aria-hidden="true">
          {RULE_TOPS.filter((t) => t < height).map((top) => (
            <span key={top} className="absolute inset-x-0 h-px bg-rule" style={{ top: su(top) }} />
          ))}
          <span className="absolute top-0 bottom-0 bg-margin" style={{ left: su(72), width: su(1.5) }} />
          <span
            className="absolute font-ui text-faint"
            style={{ left: su(500), top: su(30), fontSize: su(11) }}
          >
            Page 2
          </span>
        </div>

        {/* The student's handwriting: blue ballpoint */}
        <div lang="bn">
          {visible.map((line) => (
            <p
              key={line.top}
              className={cn("absolute m-0 font-hand-bn font-medium whitespace-nowrap text-ballpoint", line.next && "opacity-40")}
              style={{ left: su(84), top: su(line.top), fontSize: su(22), lineHeight: su(31) }}
            >
              {line.text}
            </p>
          ))}
        </div>
        <span
          aria-hidden="true"
          className="absolute origin-top-left bg-ballpoint"
          style={{ left: su(114), top: su(103), width: su(190), height: su(1.6), transform: "rotate(-0.6deg)" }}
        />

        {showMarks && (
          <div data-layer="marks">
            {/* Rubrix is unsure of one word */}
            {showDoubt && (
              <>
            <span
              aria-hidden="true"
              className="absolute border-b-2 border-dashed border-warn"
              style={{ left: su(125), top: su(136), width: su(68) }}
            />
            <span
              title="Rubrix is not sure of this word"
              className="absolute grid place-items-center rounded-full bg-warn font-ui font-bold text-white"
              style={{ left: su(189), top: su(96), width: su(16), height: su(16), fontSize: su(11) }}
            >
              ?
            </span>
              </>
            )}

            {/* Red pen */}
            <div
              className={cn("absolute grid origin-top-left place-items-center", draw)}
              style={{ left: su(8), top: su(66), width: su(56), height: su(46), transform: "rotate(-6deg)", ...delay(300) }}
            >
              <span aria-hidden="true" className="absolute inset-0 rounded-[50%] border-pen" style={{ borderWidth: su(2) }} />
              <span className="relative font-pen font-bold text-pen" style={{ fontSize: su(28), lineHeight: su(28) }}>
                {num(formatHandMark(total))}
              </span>
            </div>
            <Check
              aria-hidden="true"
              className={cn("absolute origin-top-left text-pen", draw)}
              strokeWidth={2.6}
              style={{ left: su(347), top: su(172), width: su(28), height: su(28), transform: "rotate(6deg)", ...delay(500) }}
            />
            <span
              aria-hidden="true"
              className={cn("absolute origin-top-left bg-pen", draw)}
              style={{ left: su(143), top: su(273), width: su(64), height: su(2.2), transform: "rotate(-1deg)", ...delay(650) }}
            />
            <span
              className={cn("absolute origin-top-left font-pen font-bold whitespace-nowrap text-pen", draw)}
              style={{ left: su(219), top: su(238), fontSize: su(26), transform: "rotate(-4deg)", ...delay(750) }}
            >
              unit?
            </span>
            <span
              aria-hidden="true"
              className={cn("absolute origin-top-left bg-pen", draw)}
              style={{ left: su(314), top: su(375), width: su(115), height: su(2.2), transform: "rotate(0.8deg)", ...delay(850) }}
            />
            <span
              className={cn("absolute origin-top-left font-pen font-bold whitespace-nowrap text-pen", draw)}
              style={{ left: su(310), top: su(374), fontSize: su(26), transform: "rotate(2deg)", ...delay(950) }}
            >
              and acceleration?
            </span>

            {points.map((point) => (
              <span
                key={point.id}
                className={cn("absolute flex items-center", draw)}
                style={{ left: su(472), top: su(POINT_MARK_TOP[point.id] ?? 0), gap: su(6), ...delay(1000 + point.id * 120) }}
              >
                <span
                  aria-hidden="true"
                  className="grid place-items-center rounded-full bg-pen font-ui font-bold text-white"
                  style={{ width: su(18), height: su(18), fontSize: su(11) }}
                >
                  {num(point.id)}
                </span>
                <span className="sr-only">Point {point.id}:</span>
                <span className="font-pen font-bold text-pen" style={{ fontSize: su(28), lineHeight: su(28) }}>
                  {`+${num(formatHandMark(point.awarded))}`}
                </span>
              </span>
            ))}
          </div>
        )}
      </div>
    </figure>
  );
}

export const SCRIPT_PAGE = { width: PAGE_WIDTH, height: PAGE_HEIGHT } as const;
