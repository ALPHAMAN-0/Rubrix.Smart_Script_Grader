import { CheckCheck, FlaskConical, MessageSquareText, Timer, TrendingUp, type LucideIcon } from "lucide-react";
import { annualExam, q3 } from "@/data/demo";
import { impact } from "@/data/analytics";
import { percent } from "@/lib/marks";
import { Card } from "./Card";
import { durationLabel, signedPoints } from "./format";
import { topicsWeakestFirst } from "./TopicsCard";

const weakest = topicsWeakestFirst[0];

const tiles: { label: string; value: string; note: string; icon: LucideIcon }[] = [
  {
    label: "Time per script",
    value: durationLabel(impact.secondsPerScript),
    note: `About ${impact.minutesByHand} min by hand`,
    icon: Timer,
  },
  {
    label: "Marks you kept",
    value: `${percent(impact.suggestedMarks - impact.marksChanged, impact.suggestedMarks)}%`,
    note: `You changed ${impact.marksChanged} of ${impact.suggestedMarks}`,
    icon: CheckCheck,
  },
  {
    label: "Got feedback",
    value: `${impact.withFeedback} of ${annualExam.scripts}`,
    note: "On every answer",
    icon: MessageSquareText,
  },
  {
    label: "Weakest topic",
    value: signedPoints(weakest.percent - impact.weakestTopicBefore),
    note: `${q3.topic}, ${impact.weakestTopicBefore}% → ${weakest.percent}%`,
    icon: TrendingUp,
  },
];

/** Four stat tiles on what Rubrix changed for this exam. The figures are sample data and say so. */
export function ImpactPanel() {
  return (
    <Card
      title="What changed this exam"
      sub="How we track SDG 4.1 and 4.c"
      aside={
        <span className="inline-flex shrink-0 items-center gap-[5px] rounded-full bg-sunken py-[3px] pr-[9px] pl-[7px] text-xs leading-4 font-semibold whitespace-nowrap text-ink-2">
          <FlaskConical aria-hidden="true" size={13} strokeWidth={2.2} />
          Sample data
        </span>
      }
    >
      <dl className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
        {tiles.map((tile) => (
          <div key={tile.label} className="flex flex-col gap-1 rounded-md bg-canvas p-3.5">
            <dt className="flex items-center gap-1.5 text-xs leading-4 font-semibold text-ink-2">
              <tile.icon aria-hidden="true" size={14} className="shrink-0" />
              {tile.label}
            </dt>
            <dd className="text-[22px] leading-7 font-semibold whitespace-nowrap text-ink">{tile.value}</dd>
            <dd className="text-xs leading-[17px] text-muted">{tile.note}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
