"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/cn";
import { useSettings } from "@/lib/settings";
import { AppSidebar } from "./AppSidebar";
import { FocusRail } from "./FocusRail";
import { SHELL_TEXT, langAttr } from "./shellText";

/** Phone header: the sidebar folds into a full-screen menu. */
function MobileBar() {
  const path = usePathname();
  const { settings } = useSettings();
  const t = SHELL_TEXT[settings.language];
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn !== null && openOn === path;
  const setOpen = (next: boolean) => setOpenOn(next ? path : null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    // A dialog or the workspace menu inside handles its own Escape first (and prevents its default).
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !e.defaultPrevented && setOpenOn(null);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-surface/95 px-4 backdrop-blur md:hidden">
        <Logo size="sm" />
        <button
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? t.closeMenu : t.openMenu}
          lang={langAttr(settings.language)}
          onClick={() => setOpen(!open)}
          className="grid size-11 place-items-center rounded-sm text-ink hover:bg-canvas"
        >
          {open ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
        </button>
      </header>
      {/* Outside the header: its backdrop-filter would make it the containing block of this fixed panel (0px tall). */}
      <div id={menuId} hidden={!open} className="fixed inset-x-0 top-14 bottom-0 z-40 overflow-y-auto bg-surface md:hidden">
        <AppSidebar />
      </div>
    </>
  );
}

interface AppShellProps {
  children: ReactNode;
  /** "focus" swaps the sidebar for the icon rail, as on the review screen. */
  mode?: "workspace" | "focus";
}

export function AppShell({ children, mode = "workspace" }: AppShellProps) {
  const focus = mode === "focus";
  return (
    <div className={cn("min-h-dvh bg-canvas md:grid", focus ? "md:grid-cols-[64px_minmax(0,1fr)]" : "md:grid-cols-[240px_minmax(0,1fr)]")}>
      {/* z-30: the workspace menu opens over the page next to the sidebar. */}
      <aside className="sticky top-0 z-30 hidden h-dvh border-r border-line md:block">{focus ? <FocusRail /> : <AppSidebar />}</aside>
      <MobileBar />
      <main id="main" tabIndex={-1} className={cn("min-w-0 outline-none", !focus && "px-4 py-6 md:px-8 md:py-8")}>
        {children}
      </main>
    </div>
  );
}
