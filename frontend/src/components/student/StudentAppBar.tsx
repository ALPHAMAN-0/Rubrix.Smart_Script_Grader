import Link from "next/link";
import { Languages } from "lucide-react";
import { LogoMark, Wordmark } from "@/components/brand/Logo";
import { nusrat } from "@/data/demo";
import type { StudentLanguage } from "@/data/student";
import { cn } from "@/lib/cn";
import { TAP_44 } from "./format";

/** The pill that turns the student screens English and back (aria-pressed). */
export function LanguageToggle({
  lang,
  onChange,
  describedBy,
}: {
  lang: StudentLanguage;
  onChange: (next: StudentLanguage) => void;
  describedBy?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={lang === "en"}
      aria-describedby={describedBy}
      onClick={() => onChange(lang === "bn" ? "en" : "bn")}
      className={cn(
        TAP_44,
        "btn inline-flex h-8 shrink-0 items-center gap-1.5 rounded-2xl px-3 text-[12px] font-semibold ring-1 ring-inset",
        lang === "en" ? "bg-ink text-white ring-ink" : "bg-surface text-ink-2 ring-line-strong hover:ring-ink-2/50",
      )}
    >
      <Languages aria-hidden="true" size={14} />
      <span lang="en">English</span>
    </button>
  );
}

interface StudentAppBarProps {
  /** With a language, the bar shows the English toggle; the profile keeps it in its own row. */
  lang?: StudentLanguage;
  onLangChange?: (next: StudentLanguage) => void;
  embedded?: boolean;
}

/** Logo, language toggle and Nusrat's initial: the top of the student's tab screens. */
export function StudentAppBar({ lang, onLangChange, embedded = false }: StudentAppBarProps) {
  const Top = embedded ? "div" : "header";
  return (
    <Top className={cn("flex items-center justify-between px-4 pb-2.5", embedded ? "pt-1.5" : "pt-3")}>
      <Link href="/" aria-label="Rubrix home" className="inline-flex items-center gap-2">
        <LogoMark size={28} />
        <Wordmark className="text-[20px] text-ink" />
      </Link>
      <div className="flex items-center gap-2.5">
        {lang && onLangChange && <LanguageToggle lang={lang} onChange={onLangChange} />}
        <span
          aria-hidden="true"
          lang="bn"
          className="grid size-8 place-items-center rounded-full bg-sunken text-[14px] font-semibold text-ink-2"
        >
          {nusrat.initialBn}
        </span>
      </div>
    </Top>
  );
}
