import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface CardProps {
  title: string;
  sub: string;
  /** Something to put at the right of the title, e.g. a pill. */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** A white analytics card with an h2 title and a one-line explanation. */
export function Card({ title, sub, aside, children, className }: CardProps) {
  const id = `card-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section
      aria-labelledby={id}
      className={cn("flex min-w-0 flex-col gap-[18px] rounded-[12px] bg-surface p-5 ring-1 ring-line ring-inset sm:p-6", className)}
    >
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 id={id} className="text-base leading-[21px] font-semibold text-ink">
            {title}
          </h2>
          <p className="text-xs leading-[17px] text-muted">{sub}</p>
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}
