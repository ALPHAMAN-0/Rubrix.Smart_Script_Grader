"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoMark } from "@/components/brand/Logo";
import { teacher } from "@/data/demo";
import { cn } from "@/lib/cn";
import { TEACHER_NAV, navLabel, normalisePath } from "./nav";

/** The narrow icon rail used while reviewing, so the script gets the room. */
export function FocusRail({ className }: { className?: string }) {
  const path = normalisePath(usePathname());

  return (
    <div className={cn("flex h-full w-16 flex-col items-center justify-between bg-surface py-5", className)}>
      <div className="flex flex-col items-center gap-7">
        <Link href="/" aria-label="Rubrix home">
          <LogoMark size={30} />
        </Link>
        <nav aria-label="Teacher workspace">
          <ul className="flex flex-col items-center gap-2">
            {TEACHER_NAV.map((item) => {
              const current = item.match(path);
              const Icon = item.icon;
              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    title={item.label}
                    aria-label={navLabel(item) ?? item.label}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "grid size-10 place-items-center rounded-[8px] transition-colors",
                      current ? "bg-sunken text-ink" : "text-ink-2 hover:bg-canvas hover:text-ink",
                    )}
                  >
                    <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      <span
        aria-label={`Signed in as ${teacher.name}`}
        role="img"
        className="grid size-8 place-items-center rounded-full bg-[#dce3ee] text-xs font-bold text-ink-2"
      >
        {teacher.initials}
      </span>
    </div>
  );
}
