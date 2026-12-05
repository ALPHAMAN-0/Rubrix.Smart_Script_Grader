import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { lostMarkReasons, q3, topics } from "@/data/demo";
import { CLASS_SET_HREF } from "@/data/analytics";
import { cn } from "@/lib/cn";
import { Card } from "./Card";

/** Topics sorted from the weakest up, so the one to reteach is on top. */
export const topicsWeakestFirst = [...topics].sort((a, b) => a.percent - b.percent);

/**
 * Share of marks earned per topic. Every bar carries its value as text and its name in the row,
 * so the list itself is the chart's text alternative.
 */
export function TopicsCard() {
  return (
    <Card title="Topics, weakest first" sub="Share of available marks the class earned on each topic">
      <ol aria-label="Topics, weakest first" className="@container flex flex-col gap-3">
        {topicsWeakestFirst.map((topic, i) => {
          const weakest = i === 0;
          return (
            <li
              key={topic.name}
              className="grid grid-cols-[minmax(0,1fr)_40px] items-center gap-x-3.5 gap-y-1 @[24rem]:grid-cols-[190px_minmax(0,1fr)_40px]"
            >
              <span
                className={cn(
                  "col-span-2 text-[13px] leading-[17px] text-ink @[24rem]:col-span-1",
                  weakest ? "font-semibold" : "font-medium",
                )}
              >
                {topic.name}
                {weakest && <span className="sr-only"> (weakest)</span>}
              </span>
              <span aria-hidden="true" className={cn("h-2.5 rounded-r-[4px]", weakest ? "bg-pen-soft" : "bg-sunken")}>
                <span
                  className={cn("block h-full rounded-r-[4px]", weakest ? "bg-pen" : "bg-ink-2")}
                  style={{ width: `${topic.percent}%` }}
                />
              </span>
              <span className={cn("text-right text-[13px] leading-[17px] text-ink tabular-nums", weakest ? "font-bold" : "font-semibold")}>
                {topic.percent}%
              </span>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-col gap-2.5 rounded-md bg-pen-soft p-4">
        <h3 className="text-[13px] leading-[17px] font-semibold text-pen-text">Why marks were lost in {q3.topic}</h3>
        <ul className="flex flex-col gap-2.5">
          {lostMarkReasons.map((r) => (
            <li key={r.reason} className="flex items-center gap-2.5">
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-pen" />
              <span className="min-w-0 flex-1 text-[13px] leading-[18px] text-ink">{r.reason}</span>
              <span className="font-mono text-xs whitespace-nowrap text-ink-2">{r.scripts} scripts</span>
            </li>
          ))}
        </ul>
        <Link
          href={CLASS_SET_HREF}
          className="link-draw inline-flex items-center gap-1.5 self-start pt-1 text-[13px] leading-[18px] font-bold text-pen-text max-md:min-h-11"
        >
          Make a 5-question practice set on this topic
          <ArrowRight aria-hidden="true" size={14} className="shrink-0" />
        </Link>
      </div>
    </Card>
  );
}
