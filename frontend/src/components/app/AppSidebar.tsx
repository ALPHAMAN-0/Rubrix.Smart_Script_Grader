"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronsUpDown, Settings } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitch, type Language } from "@/components/ui/Segmented";
import { school, teacher } from "@/data/demo";
import { cn } from "@/lib/cn";
import { TEACHER_NAV, navLabel, normalisePath } from "./nav";

export function AppSidebar({ className }: { className?: string }) {
  const path = normalisePath(usePathname());
  const [language, setLanguage] = useState<Language>("en");

  return (
    <div className={cn("flex h-full flex-col bg-surface px-3.5 py-5", className)}>
      <div className="flex flex-1 flex-col gap-[22px]">
        <Logo href="/" className="px-1.5" />

        <button
          type="button"
          aria-label={`Workspace: ${school.name}`}
          className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left ring-1 ring-inset ring-line transition-colors hover:bg-canvas max-md:min-h-11"
        >
          <span aria-hidden="true" className="grid size-[30px] place-items-center rounded-sm bg-sunken text-xs font-bold text-ink-2">
            {school.initials}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[13px] leading-[17px] font-semibold text-ink">{school.name}</span>
            <span className="text-xs leading-4 text-muted">{school.workspace}</span>
          </span>
          <ChevronsUpDown aria-hidden="true" size={14} className="text-muted" />
        </button>

        <nav aria-label="Teacher workspace">
          <ul className="flex flex-col gap-0.5">
            {TEACHER_NAV.map((item) => {
              const current = item.match(path);
              const Icon = item.icon;
              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    aria-label={navLabel(item)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-sm leading-5 transition-colors max-md:min-h-11",
                      current ? "bg-sunken font-semibold text-ink" : "font-medium text-ink-2 hover:bg-canvas hover:text-ink",
                    )}
                  >
                    <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
                    <span className="flex-1">{item.label}</span>
                    {item.count ? (
                      <span aria-hidden="true" className="rounded-full bg-ink px-[7px] py-px text-[11px] leading-[15px] font-bold text-white">
                        {item.count}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="flex flex-col gap-3.5">
        <LanguageSwitch value={language} onChange={setLanguage} />
        <div className="flex items-center gap-2.5 border-t border-line px-1.5 pt-3">
          <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-[#dce3ee] text-xs font-bold text-ink-2">
            {teacher.initials}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[13px] leading-[17px] font-semibold text-ink">{teacher.name}</span>
            <span className="text-xs leading-4 text-muted">
              {teacher.subject} · {teacher.classLabel}
            </span>
          </span>
          <button
            type="button"
            aria-label="Settings"
            className="grid size-8 place-items-center rounded-sm text-muted transition-colors hover:bg-canvas hover:text-ink max-md:size-11"
          >
            <Settings aria-hidden="true" size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
