"use client";

import { useState, type PointerEvent } from "react";
import { sectionBTrend } from "@/data/demo";
import { cn } from "@/lib/cn";
import { Card } from "./Card";

// Geometry from the design's 644 × 212 plot: a 44px tick gutter, then the plot.
const Y_MIN = 40;
const Y_MAX = 70;
const TICKS = [70, 60, 50, 40];
const TOP = 12.5; // px of the 70% line
const BASE = 182.5; // px of the 40% line
const HEIGHT = 212;
const INSET = (40 / 600) * 100; // first and last exam sit 40px inside a 600px plot

const yOf = (percent: number) => TOP + ((Y_MAX - percent) / (Y_MAX - Y_MIN)) * (BASE - TOP);
const xs = sectionBTrend.map((_, i) => INSET + (i * (100 - 2 * INSET)) / (sectionBTrend.length - 1));
const last = sectionBTrend.length - 1;

/**
 * The class average for each exam this year, as one line. The x positions are percentages and
 * the y positions pixels, so the line stretches with the card while dots and labels keep their size.
 */
export function TrendChart() {
  const [active, setActive] = useState<number | null>(null);

  // The pointer snaps to the nearest exam: readers aim at an exam, not at a 2px line.
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    if (box.width === 0) return;
    const at = ((e.clientX - box.left) / box.width) * 100;
    setActive(xs.reduce((best, x, i) => (Math.abs(x - at) < Math.abs(xs[best] - at) ? i : best), 0));
  };

  return (
    <Card title="Class average across this year's exams" sub="Share of total marks earned by Section B">
      <figure>
        <div aria-hidden="true" className="relative" style={{ height: HEIGHT }}>
          {TICKS.map((tick) => (
            <span
              key={tick}
              className="absolute left-0 w-[34px] text-right text-xs leading-4 text-muted tabular-nums"
              style={{ top: yOf(tick) - 8.5 }}
            >
              {tick}%
            </span>
          ))}

          <div
            data-testid="trend-plot"
            onPointerMove={onPointerMove}
            onPointerLeave={() => setActive(null)}
            className="absolute inset-y-0 right-0 left-[44px]"
          >
            {TICKS.map((tick) => (
              <span
                key={tick}
                className={cn("absolute inset-x-0 h-px", tick === Y_MIN ? "bg-line-strong" : "bg-line")}
                style={{ top: yOf(tick) - 0.5 }}
              />
            ))}

            {active !== null && (
              <span className="absolute w-px bg-line-strong" style={{ left: `${xs[active]}%`, top: TOP, height: BASE - TOP }} />
            )}

            <svg viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
              <polyline
                points={sectionBTrend.map((e, i) => `${xs[i]},${yOf(e.percent)}`).join(" ")}
                fill="none"
                stroke="var(--ballpoint)"
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {sectionBTrend.map((e, i) => {
              const edge = i === 0 || i === last;
              return (
                <div key={e.exam}>
                  <span
                    className={cn(
                      "absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-sun ring-2 ring-ballpoint",
                      i === last ? "size-2.5" : "size-2",
                      active === i && "scale-125",
                    )}
                    style={{ left: `${xs[i]}%`, top: yOf(e.percent) }}
                  />
                  {/* Label the first and last exams; the axis and the table carry the rest. */}
                  {edge && (
                    <span
                      className="absolute w-12 -translate-x-1/2 text-center text-[13px] leading-[17px] font-bold text-ink"
                      style={{ left: `${xs[i]}%`, top: yOf(e.percent) - 28 }}
                    >
                      {e.percent}%
                    </span>
                  )}
                  <span
                    className={cn(
                      "absolute top-[192px] -translate-x-1/2 text-center text-xs leading-4 whitespace-nowrap",
                      i === last ? "font-semibold text-ink" : "text-muted",
                    )}
                    style={{ left: `${xs[i]}%` }}
                  >
                    {e.exam}
                  </span>
                </div>
              );
            })}

            {active !== null && (
              <span
                data-testid="trend-tooltip"
                className={cn(
                  "absolute z-10 flex flex-col rounded-sm bg-surface px-2.5 py-1.5 whitespace-nowrap shadow-float ring-1 ring-line",
                  xs[active] > 50 ? "-translate-x-full -ml-3" : "ml-3",
                )}
                style={{ left: `${xs[active]}%`, top: yOf(sectionBTrend[active].percent) + 6 }}
              >
                <span className="text-sm leading-[18px] font-bold text-ink">{sectionBTrend[active].percent}%</span>
                <span className="text-xs leading-4 text-muted">{sectionBTrend[active].exam}</span>
              </span>
            )}
          </div>
        </div>

        <div className="sr-only">
          <table>
            <caption>Class average for each exam this year</caption>
            <thead>
              <tr>
                <th scope="col">Exam</th>
                <th scope="col">Class average</th>
              </tr>
            </thead>
            <tbody>
              {sectionBTrend.map((e) => (
                <tr key={e.exam}>
                  <th scope="row">{e.exam}</th>
                  <td>{e.percent}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </figure>
    </Card>
  );
}
