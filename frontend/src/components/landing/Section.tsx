import { Check } from "lucide-react";
import type { ReactNode } from "react";
import type { Tone } from "@/data/landing";
import { cn } from "@/lib/cn";
import { FILL, ON_FILL, TEXT } from "./tones";

/** Side padding shared by every band; the content inside is at most 1200px wide (120px margins at 1440). */
export const BAND = "px-5 md:px-8 lg:px-12";
export const WRAP = "mx-auto w-full max-w-[1200px]";
/** The sticky header is 76px tall: anchors land below it. */
export const SECTION_Y = "scroll-mt-[76px] py-16 md:py-20 xl:py-24";

interface SectionProps {
  id?: string;
  /** Id of the section's h2: names the region. */
  labelledBy: string;
  className?: string;
  children: ReactNode;
}

export function Section({ id, labelledBy, className, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn(BAND, SECTION_Y, className)}>
      {children}
    </section>
  );
}

export function Eyebrow({ tone, children }: { tone: Tone | "ballpoint"; children: ReactNode }) {
  return (
    <p className={cn("text-sm leading-5 font-bold", tone === "ballpoint" ? "text-ballpoint" : TEXT[tone])}>{children}</p>
  );
}

export function SectionHeading({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <h2 id={id} className={cn("font-display text-[30px] leading-[38px] text-ink md:text-[40px] md:leading-[48px]", className)}>
      {children}
    </h2>
  );
}

export function SectionBody({ children }: { children: ReactNode }) {
  return <p className="text-[17px] leading-7 text-ink-2">{children}</p>;
}

/** Points with a coloured check dot, as in the For teachers / Bangla / students sections. */
export function CheckList({ items }: { items: readonly { tone: Tone; text: string }[] }) {
  return (
    <ul className="flex flex-col gap-3.5 pt-2">
      {items.map((item) => (
        <li key={item.text} className="flex gap-3 text-base leading-[25px] text-ink">
          <span
            aria-hidden="true"
            className={cn("mt-px grid size-[22px] shrink-0 place-items-center rounded-full", FILL[item.tone], ON_FILL[item.tone])}
          >
            <Check size={13} strokeWidth={2.6} />
          </span>
          <span className="min-w-0 flex-1">{item.text}</span>
        </li>
      ))}
    </ul>
  );
}
