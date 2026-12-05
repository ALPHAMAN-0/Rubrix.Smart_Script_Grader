import Link from "next/link";
import { Award, BookOpenCheck, UserRound, type LucideIcon } from "lucide-react";
import { studentRoutes, type StudentLanguage } from "@/data/student";
import { cn } from "@/lib/cn";

const COPY = {
  bn: { menu: "শিক্ষার্থীর মেনু", result: "ফলাফল", practice: "অনুশীলন", me: "আমি" },
  en: { menu: "Student menu", result: "Result", practice: "Practice", me: "Me" },
} as const;

export type StudentTab = "result" | "practice" | "me";

const TABS: { key: StudentTab; icon: LucideIcon }[] = [
  { key: "result", icon: Award },
  { key: "practice", icon: BookOpenCheck },
  { key: "me", icon: UserRound },
];

const TAB = "flex min-h-11 w-22 flex-col items-center justify-center gap-[3px] rounded-[10px] text-[11px]/[14px]";

/** Result / practice / me: the student's three screens. */
export function TabBar({ lang, current, embedded = false }: { lang: StudentLanguage; current: StudentTab; embedded?: boolean }) {
  const t = COPY[lang];
  const Bar = embedded ? "div" : "nav";
  return (
    <Bar
      aria-label={embedded ? undefined : t.menu}
      className={cn(
        "border-t border-line bg-surface px-6 pt-2 pb-2",
        !embedded && "sticky bottom-0 z-10 pb-[max(8px,env(safe-area-inset-bottom))]",
      )}
    >
      <ul className="flex justify-between">
        {TABS.map(({ key, icon: Icon }) => {
          const active = key === current;
          return (
            <li key={key}>
              <Link
                href={studentRoutes[key]}
                aria-current={active ? "page" : undefined}
                className={cn(TAB, active ? "font-bold text-ink" : "font-medium text-muted transition-colors hover:text-ink")}
              >
                <Icon aria-hidden="true" size={22} strokeWidth={2} />
                {t[key]}
              </Link>
            </li>
          );
        })}
      </ul>
    </Bar>
  );
}
