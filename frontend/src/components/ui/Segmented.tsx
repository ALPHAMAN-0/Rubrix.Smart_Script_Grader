"use client";

import { cn } from "@/lib/cn";

interface SegmentedProps<T extends string> {
  /** Names the group for screen readers. */
  label: string;
  options: readonly { value: T; label: string; lang?: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  size?: "sm" | "md";
}

/** A two-or-more way switch: each option is a toggle button with aria-pressed. */
export function Segmented<T extends string>({ label, options, value, onChange, className, size = "sm" }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn("flex gap-[3px] rounded-[8px] bg-sunken p-[3px]", className)}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            lang={option.lang}
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex-1 rounded-sm font-semibold whitespace-nowrap transition-colors",
              size === "sm" ? "min-h-[25px] px-2.5 text-xs leading-[17px] max-md:min-h-11" : "min-h-8 px-3 text-[13px] max-md:min-h-11",
              active ? "bg-surface text-ink shadow-[0_0_0_1px_var(--line)]" : "text-muted hover:text-ink",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "bn", label: "বাংলা", lang: "bn" },
] as const;

export type Language = (typeof LANGUAGES)[number]["value"];

export function LanguageSwitch({
  value,
  onChange,
  className,
}: {
  value: Language;
  onChange: (value: Language) => void;
  className?: string;
}) {
  return <Segmented label="Interface language" options={LANGUAGES} value={value} onChange={onChange} className={className} />;
}
