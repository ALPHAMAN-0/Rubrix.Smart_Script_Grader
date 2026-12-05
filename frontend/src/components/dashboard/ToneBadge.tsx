import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Tone = "neutral" | "ok" | "warn" | "sky";

const TONES: Record<Tone, string> = {
  neutral: "bg-sunken text-ink-2",
  ok: "bg-ok-soft text-ok-text",
  warn: "bg-warn-soft text-warn-text",
  sky: "bg-sky-soft text-sky-text",
};

/**
 * StatusBadge's look with the icon the design picks for each stage
 * (clipboard-check, file-pen-line, image-off, user-search...).
 * Status is always an icon plus words, never colour alone.
 */
export function ToneBadge({
  tone,
  icon: Icon,
  children,
  className,
}: {
  tone: Tone;
  icon: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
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
      {children}
    </span>
  );
}
