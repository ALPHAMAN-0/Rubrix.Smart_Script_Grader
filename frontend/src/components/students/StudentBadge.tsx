import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

const TONES = {
  ok: "bg-ok-soft text-ok-text",
  warn: "bg-warn-soft text-warn-text",
} as const;

/** StatusBadge's look with the Students screen's own words: always an icon plus words. */
export function StudentBadge({ tone, icon: Icon, label, className }: { tone: keyof typeof TONES; icon: LucideIcon; label: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[5px] rounded-full py-[3px] pr-[9px] pl-[7px] text-xs leading-4 font-semibold whitespace-nowrap",
        TONES[tone],
        className,
      )}
    >
      <Icon aria-hidden="true" size={13} strokeWidth={2.2} className="shrink-0" />
      {label}
    </span>
  );
}
