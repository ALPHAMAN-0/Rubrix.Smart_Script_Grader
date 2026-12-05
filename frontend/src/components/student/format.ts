import type { StudentLanguage } from "@/data/student";
import { formatBanglaMark, formatHandMark, toBanglaDigits } from "@/lib/marks";

/** A number in the screen's language: ১৭ or 17. */
export function digits(lang: StudentLanguage, value: number): string {
  return lang === "bn" ? toBanglaDigits(value) : String(value);
}

/** A mark as the student screens print it: ৩½ or 3½. */
export function markText(lang: StudentLanguage, value: number): string {
  return lang === "bn" ? formatBanglaMark(value) : formatHandMark(value);
}

/**
 * The design draws some controls smaller than a thumb (32px pills). This
 * stretches the tap area to 44px without changing how the control looks.
 */
export const TAP_44 = "relative after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-['']";
