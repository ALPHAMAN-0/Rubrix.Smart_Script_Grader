"use client";

import Link from "next/link";
import { Award, BookOpenCheck, UserRound, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import type { StudentLanguage } from "@/data/student";
import { cn } from "@/lib/cn";

const COPY = {
  bn: { menu: "শিক্ষার্থীর মেনু", result: "ফলাফল", practice: "অনুশীলন", me: "আমি", soon: "শীঘ্রই আসছে" },
  en: { menu: "Student menu", result: "Result", practice: "Practice", me: "Me", soon: "coming soon" },
} as const;

type SoonTab = "practice" | "me";

const SOON_TABS: { key: SoonTab; icon: LucideIcon }[] = [
  { key: "practice", icon: BookOpenCheck },
  { key: "me", icon: UserRound },
];

const TAB = "flex min-h-11 w-22 flex-col items-center justify-center gap-[3px] rounded-[10px] text-[11px]/[14px]";

/** How long the "coming soon" note stays up. */
const NOTE_MS = 4000;

/**
 * Result / practice / me. Only the result page exists in this demo, so the
 * other two tabs say so instead of going nowhere.
 */
export function TabBar({ lang, embedded = false }: { lang: StudentLanguage; embedded?: boolean }) {
  const t = COPY[lang];
  const [soon, setSoon] = useState<SoonTab | null>(null);

  useEffect(() => {
    if (!soon) return;
    const timer = setTimeout(() => setSoon(null), NOTE_MS);
    return () => clearTimeout(timer);
  }, [soon]);

  const Bar = embedded ? "div" : "nav";
  return (
    <Bar
      aria-label={embedded ? undefined : t.menu}
      className={cn(
        "relative border-t border-line bg-surface px-6 pt-2 pb-2",
        !embedded && "sticky bottom-0 z-10 pb-[max(8px,env(safe-area-inset-bottom))]",
      )}
    >
      <p role="status" className="pointer-events-none absolute inset-x-0 bottom-full mb-2 flex justify-center">
        {soon && (
          <span className="rounded-full bg-ink px-3 py-1.5 text-[12px]/[17px] font-semibold text-white shadow-chip">
            {t[soon]} {t.soon}
          </span>
        )}
      </p>
      <ul className="flex justify-between">
        <li>
          <Link href="/student/" aria-current="page" className={cn(TAB, "font-bold text-ink")}>
            <Award aria-hidden="true" size={22} strokeWidth={2} />
            {t.result}
          </Link>
        </li>
        {SOON_TABS.map(({ key, icon: Icon }) => (
          <li key={key}>
            <button
              type="button"
              onClick={() => setSoon(key)}
              className={cn(TAB, "font-medium text-muted transition-colors hover:text-ink")}
            >
              <Icon aria-hidden="true" size={22} strokeWidth={2} />
              {t[key]}
            </button>
          </li>
        ))}
      </ul>
    </Bar>
  );
}
