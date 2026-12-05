"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Settings } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { SettingsDialog } from "@/components/settings/SettingsDialog";
import { Segmented } from "@/components/ui/Segmented";
import { teacher } from "@/data/demo";
import { cn } from "@/lib/cn";
import { useSettings } from "@/lib/settings";
import { navLabel, normalisePath } from "./nav";
import { useTeacherNav } from "./useTeacherNav";
import { SHELL_TEXT, langAttr } from "./shellText";
import { WorkspaceMenu } from "./WorkspaceMenu";

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "bn", label: "বাংলা", lang: "bn" },
] as const;

export function AppSidebar({ className }: { className?: string }) {
  const path = normalisePath(usePathname());
  const nav = useTeacherNav();
  const { settings, update } = useSettings();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const t = SHELL_TEXT[settings.language];
  const lang = langAttr(settings.language);

  return (
    <div className={cn("flex h-full flex-col bg-surface px-3.5 py-5", className)}>
      <div className="flex flex-1 flex-col gap-[22px]">
        <Logo href="/" className="px-1.5" />

        <WorkspaceMenu />

        <nav aria-label={t.navLabel} lang={lang}>
          <ul className="flex flex-col gap-0.5">
            {nav.map((item) => {
              const current = item.match(path);
              const Icon = item.icon;
              return (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    aria-label={navLabel(item, t)}
                    lang={lang}
                    className={cn(
                      "flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-sm leading-5 transition-colors max-md:min-h-11",
                      current ? "bg-sunken font-semibold text-ink" : "font-medium text-ink-2 hover:bg-canvas hover:text-ink",
                    )}
                  >
                    <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
                    <span className="flex-1">{t.nav[item.key]}</span>
                    {item.count ? (
                      <span aria-hidden="true" className="rounded-full bg-ink px-[7px] py-px text-[11px] leading-[15px] font-bold text-white">
                        {t.count(item.count)}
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
        <Segmented label={t.languageGroup} options={LANGUAGES} value={settings.language} onChange={(language) => update({ language })} />
        <div className="flex items-center gap-2.5 border-t border-line px-1.5 pt-3">
          <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-[#dce3ee] text-xs font-bold text-ink-2">
            {teacher.initials}
          </span>
          <span lang={lang} className="flex min-w-0 flex-1 flex-col">
            <span className="text-[13px] leading-[17px] font-semibold text-ink">{t.teacherName}</span>
            <span className="text-xs leading-4 text-muted">{t.teacherRole}</span>
          </span>
          <button
            type="button"
            aria-label={t.settings}
            aria-haspopup="dialog"
            lang={lang}
            onClick={() => setSettingsOpen(true)}
            className="grid size-8 place-items-center rounded-sm text-muted transition-colors hover:bg-canvas hover:text-ink max-md:size-11"
          >
            <Settings aria-hidden="true" size={16} />
          </button>
        </div>
      </div>

      {settingsOpen ? <SettingsDialog onClose={() => setSettingsOpen(false)} /> : null}
    </div>
  );
}
