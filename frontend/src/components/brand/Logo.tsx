import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

/** The red check mark tile: the only red outside the marks themselves. */
export function LogoMark({ size = 30, className }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("grid shrink-0 place-items-center rounded-[8px] bg-pen text-white", className)}
      style={{ width: size, height: size }}
    >
      <Check size={Math.round(size * 0.6)} strokeWidth={2.6} />
    </span>
  );
}

interface LogoProps {
  href?: string;
  size?: "sm" | "md";
  tagline?: string;
  className?: string;
}

export function Logo({ href = "/", size = "md", tagline, className }: LogoProps) {
  const mark = size === "sm" ? 26 : 30;
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5", className)} aria-label="Rubrix home">
      <LogoMark size={mark} />
      <span className={cn("font-display leading-none text-ink", size === "sm" ? "text-[20px]" : "text-2xl")}>Rubrix</span>
      {tagline && <span className="ml-1 text-[13px] text-muted">{tagline}</span>}
    </Link>
  );
}
