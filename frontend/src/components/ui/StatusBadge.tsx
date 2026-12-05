import {
  CircleCheck,
  ClipboardList,
  FileImage,
  FilePen,
  Loader,
  PenLine,
  TriangleAlert,
  UserRoundSearch,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "pen" | "ok" | "warn" | "sky";

// Status is always an icon plus words, never colour alone (00 Components).
export const STATUSES = {
  ai: { tone: "neutral", icon: Loader, words: "AI marking" },
  lost: { tone: "pen", icon: PenLine, words: "Marks lost" },
  approved: { tone: "ok", icon: CircleCheck, words: "Approved" },
  review: { tone: "warn", icon: TriangleAlert, words: "Needs review" },
  inReview: { tone: "warn", icon: ClipboardList, words: "In review" },
  draft: { tone: "neutral", icon: FilePen, words: "Rubric draft" },
  blurry: { tone: "warn", icon: FileImage, words: "Needs a clearer photo" },
  noRoll: { tone: "warn", icon: UserRoundSearch, words: "Roll number not found" },
} as const satisfies Record<string, { tone: BadgeTone; icon: LucideIcon; words: string }>;

export type Status = keyof typeof STATUSES;

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-sunken text-ink-2",
  pen: "bg-pen-soft text-pen-text",
  ok: "bg-ok-soft text-ok-text",
  warn: "bg-warn-soft text-warn-text",
  sky: "bg-sky-soft text-sky-text",
};

interface StatusBadgeProps {
  status: Status;
  /** The screen's own words; the preset keeps its icon and colour. */
  children?: ReactNode;
  className?: string;
}

export function StatusBadge({ status, children, className }: StatusBadgeProps) {
  const { tone, icon: Icon, words } = STATUSES[status];
  return (
    <span
      data-tone={tone}
      className={cn(
        "inline-flex items-center gap-[5px] rounded-full py-[3px] pr-[9px] pl-[7px] text-xs leading-4 font-semibold whitespace-nowrap",
        TONES[tone],
        className,
      )}
    >
      <Icon aria-hidden="true" size={13} strokeWidth={2.2} className="shrink-0" />
      {children ?? words}
    </span>
  );
}
