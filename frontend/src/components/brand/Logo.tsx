import Link from "next/link";
import { cn } from "@/lib/cn";

/*
 * The Rubrix mark: an R whose leg is the teacher's red tick.
 * The letter is ink, and red appears only as the mark, as everywhere in the product.
 * Drawn on a 48-unit grid; see "00 Brand" in doc/SmartScriptGrader.pen.
 */
export const MARK_PATHS = {
  letter:
    "M8.3 36.5V12.5A2.7 2.7 0 0 1 11 9.8h9.5c5.9 0 9.3 4 9.3 9.45s-3.4 9.45-9.3 9.45h-6.8v7.8a2.7 2.7 0 0 1-5.4 0zm5.4-21.3v8.1h6.8c2.4 0 3.9-1.7 3.9-4.05s-1.5-4.05-3.9-4.05z",
  tick: "M16.2 27.6c.9-1.6 2.9-1.9 4-.6l3.6 4.6c3.8-6.5 8-12.3 12.6-17.6.7-.8 1.9-.9 2.6-.2.6.6.7 1.5.2 2.2-4.6 6.6-8.7 13.5-12.1 20.6-.8 1.6-3 1.8-4.1.4l-6.3-7.6c-.6-.5-.8-1.2-.5-1.8z",
  /** The small tick that dots the i of the wordmark (14 x 10 grid). */
  iTick:
    "M1.2 5.6c.4-.7 1.3-.8 1.8-.2l1.7 2.1C6.4 4.7 8.4 2.2 10.6.3c.4-.3.9-.3 1.2 0 .3.3.3.7.1 1-2.2 2.6-4.1 5.5-5.6 8.4-.4.7-1.3.8-1.8.2L1.4 6.4c-.3-.2-.3-.6-.2-.8z",
} as const;

export type LogoTone = "primary" | "reverse";

const TONES: Record<LogoTone, { tile: string; letter: string }> = {
  primary: { tile: "var(--ink)", letter: "#fff" },
  reverse: { tile: "#fff", letter: "var(--ink)" },
};

export function LogoMark({ size = 30, tone = "primary", className }: { size?: number; tone?: LogoTone; className?: string }) {
  const colours = TONES[tone];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      focusable="false"
    >
      <rect data-part="tile" width="48" height="48" rx="12" fill={colours.tile} />
      <path data-part="letter" fillRule="evenodd" d={MARK_PATHS.letter} fill={colours.letter} />
      <path data-part="tick" d={MARK_PATHS.tick} fill="var(--pen)" />
    </svg>
  );
}

/** "Rubrix" in Tiro Bangla, with a red pen tick for the dot of the i. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display leading-none", className)}>
      <span className="sr-only">Rubrix</span>
      <span aria-hidden="true">
        Rubr
        <span className="relative inline-block">
          ı
          <svg
            data-part="i-tick"
            viewBox="0 0 14 10"
            className="absolute top-[0.04em] left-1/2 h-[0.26em] w-[0.36em] -translate-x-[46%]"
          >
            <path d={MARK_PATHS.iTick} fill="var(--pen)" />
          </svg>
        </span>
        x
      </span>
    </span>
  );
}

interface LogoProps {
  href?: string;
  size?: "sm" | "md";
  tone?: LogoTone;
  tagline?: string;
  className?: string;
}

export function Logo({ href = "/", size = "md", tone = "primary", tagline, className }: LogoProps) {
  const mark = size === "sm" ? 26 : 30;
  const reverse = tone === "reverse";
  return (
    <Link
      href={href}
      aria-label="Rubrix home"
      className={cn("inline-flex items-center gap-2.5", reverse ? "text-white" : "text-ink", className)}
    >
      <LogoMark size={mark} tone={tone} />
      <Wordmark className={size === "sm" ? "text-[20px]" : "text-2xl"} />
      {tagline && <span className={cn("ml-1 text-[13px]", reverse ? "text-white/80" : "text-muted")}>{tagline}</span>}
    </Link>
  );
}
