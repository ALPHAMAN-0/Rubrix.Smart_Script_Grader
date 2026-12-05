"use client";

import { useState } from "react";
import { annualExam, classScores, scoreBandRanges } from "@/data/demo";
import { bandTones } from "@/data/analytics";
import { belowHalf, scoreBands } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { Card } from "./Card";

const FILL: Record<(typeof bandTones)[number], string> = {
  pen: "bg-pen",
  sun: "bg-sun",
  sky: "bg-sky",
  ok: "bg-ok",
};

/** The tallest bar's height in px, as in the design (18 students = 180px). */
const TALLEST = 180;

/** How many students scored in each band. Counts sit on the bars; a hidden table repeats them. */
export function ScoreHistogram() {
  const [active, setActive] = useState<number | null>(null);
  const { fullMarks } = annualExam;
  const bands = scoreBands(classScores, scoreBandRanges);
  const most = Math.max(...bands.map((b) => b.count));
  const barHeight = (count: number) => (count / most) * TALLEST;
  const below = belowHalf(classScores, fullMarks).length;

  return (
    <Card title="How the class scored" sub={`Number of students in each band, out of ${fullMarks} marks`}>
      <figure className="flex flex-1 flex-col gap-[18px]">
        <div aria-hidden="true" className="flex min-h-[220px] flex-1 items-end gap-3.5 border-b border-line-strong px-1">
          {bands.map((band, i) => (
            <div
              key={band.label}
              data-testid={`band-${band.label}`}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
              className="relative flex flex-1 flex-col items-center justify-end gap-1.5 self-stretch"
            >
              {active === i && (
                <span
                  className={cn(
                    "absolute z-10 rounded-sm bg-ink px-2 py-1 text-xs leading-4 font-semibold whitespace-nowrap text-white shadow-chip",
                    // The outer bands keep their tooltip inside the card.
                    i === 0 ? "left-0" : i === bands.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2",
                  )}
                  style={{ bottom: barHeight(band.count) + 28 }}
                >
                  {band.count} {band.count === 1 ? "student" : "students"} scored {band.label}
                </span>
              )}
              <span className="text-[13px] leading-4 font-bold text-ink">{band.count}</span>
              <span
                className={cn("w-6 rounded-t-[4px] transition-opacity", FILL[bandTones[i]], active === i && "opacity-80")}
                style={{ height: barHeight(band.count) }}
              />
            </div>
          ))}
        </div>
        <div aria-hidden="true" className="flex gap-3.5 px-1">
          {bands.map((band) => (
            <span key={band.label} className="flex-1 text-center text-xs leading-4 whitespace-nowrap text-muted">
              {band.label}
            </span>
          ))}
        </div>

        <div className="sr-only">
          <table>
            <caption>Students in each score band, out of {fullMarks} marks</caption>
            <thead>
              <tr>
                <th scope="col">Marks</th>
                <th scope="col">Students</th>
              </tr>
            </thead>
            <tbody>
              {bands.map((band) => (
                <tr key={band.label}>
                  <th scope="row">{band.label}</th>
                  <td>{band.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <figcaption className="flex items-start gap-2 text-xs leading-4 text-ink-2">
          <span aria-hidden="true" className="mt-[3px] size-2.5 shrink-0 rounded-[2px] bg-warn" />
          <span>
            Under {fullMarks / 2} marks (below half): {below} students,{" "}
            <a href="#support" className="link-draw">
              listed below
            </a>
          </span>
        </figcaption>
      </figure>
    </Card>
  );
}
