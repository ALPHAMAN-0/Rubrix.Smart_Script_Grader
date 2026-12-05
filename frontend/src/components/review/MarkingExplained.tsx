import { GitCompare, ListChecks, ScanText, TriangleAlert } from "lucide-react";
import { q3, q3Rubric } from "@/data/demo";
import { cn } from "@/lib/cn";

const STEPS = [
  { icon: ScanText, step: "Read the handwriting", result: `${q3.handwritingConfidence}% sure` },
  { icon: GitCompare, step: "Compared with model answer", result: `Meaning match ${q3.meaningMatch.toFixed(2)}` },
  { icon: ListChecks, step: "Checked rubric points", result: `${q3Rubric.length} of ${q3Rubric.length}` },
];

interface MarkingExplainedProps {
  /** Whether the doubtful word is ringed on the sheet. */
  showDoubt: boolean;
  onShowDoubtChange: (show: boolean) => void;
}

/** How Rubrix reached its marks, and the one word it wants the teacher to check. */
export function MarkingExplained({ showDoubt, onShowDoubtChange }: MarkingExplainedProps) {
  const { word, confidence } = q3.doubtfulWord;

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-[13px] leading-[17px] font-semibold text-ink">How Rubrix marked this answer</h3>
      <dl className="flex flex-col gap-2">
        {STEPS.map(({ icon: Icon, step, result }) => (
          <div key={step} className="flex items-center gap-2">
            <Icon aria-hidden="true" size={14} className="shrink-0 text-muted" />
            <dt className="flex-1 text-[13px] leading-[18px] text-ink-2">{step}</dt>
            <dd className="font-mono text-xs leading-[17px] font-medium whitespace-nowrap text-ink">{result}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-center gap-2 rounded-[8px] bg-warn-soft py-2 pr-1.5 pl-2.5">
        <TriangleAlert aria-hidden="true" size={14} className="shrink-0 text-warn" />
        <p className="flex-1 text-[13px] leading-[18px] font-semibold text-warn-text">
          Check one word: “<span lang="bn">{word}</span>” ({confidence}% sure)
        </p>
        <button
          type="button"
          aria-pressed={showDoubt}
          aria-label="Show the word on the script"
          onClick={() => onShowDoubtChange(!showDoubt)}
          className={cn(
            "shrink-0 rounded-sm px-1.5 py-0.5 text-xs leading-[17px] font-bold text-warn-text transition-colors hover:bg-warn/15 max-md:min-h-11 max-md:px-3",
            showDoubt && "bg-warn/15",
          )}
        >
          Show
        </button>
      </div>
    </div>
  );
}
