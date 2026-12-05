"use client";

import Link from "next/link";
import { ArrowRight, Check, ChevronsUpDown, Users } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { school } from "@/data/demo";
import { cn } from "@/lib/cn";
import { useSettings } from "@/lib/settings";
import { SHELL_TEXT, langAttr } from "./shellText";

const ITEM =
  "flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-left transition-colors hover:bg-sunken focus-visible:bg-sunken focus-visible:outline-offset-[-2px] max-md:min-h-11";

/**
 * The school switcher at the top of the sidebar: a menu button (13b Workspace Menu).
 * The demo has one school; its classes open the screen that matters for each one now.
 */
export function WorkspaceMenu() {
  const { settings } = useSettings();
  const t = SHELL_TEXT[settings.language];
  const lang = langAttr(settings.language);
  const [open, setOpen] = useState(false);
  const [startAt, setStartAt] = useState<"first" | "last">("first");
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const items = () => Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"],[role="menuitemradio"]') ?? []);

  useEffect(() => {
    if (!open) return;
    const list = items();
    list[startAt === "last" ? list.length - 1 : 0]?.focus();
    const onPointerDown = (e: Event) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, startAt]);

  const openAt = (at: "first" | "last") => {
    setStartAt(at);
    setOpen(true);
  };

  const closeToButton = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onButtonKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      openAt(e.key === "ArrowUp" ? "last" : "first");
    }
  };

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    const focusAt = (i: number) => {
      e.preventDefault();
      list[(i + list.length) % list.length].focus();
    };
    if (e.key === "ArrowDown") focusAt(index + 1);
    else if (e.key === "ArrowUp") focusAt(index - 1);
    else if (e.key === "Home") focusAt(0);
    else if (e.key === "End") focusAt(list.length - 1);
    else if (e.key === "Tab") setOpen(false);
    else if (e.key === "Escape") {
      e.preventDefault();
      // Keep the key from also closing the phone menu.
      e.stopPropagation();
      closeToButton();
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={t.workspaceButton}
        onClick={() => (open ? setOpen(false) : openAt("first"))}
        onKeyDown={onButtonKeyDown}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left ring-1 ring-inset transition-colors hover:bg-canvas max-md:min-h-11",
          open ? "bg-canvas ring-line-strong" : "ring-line",
        )}
      >
        <span aria-hidden="true" className="grid size-[30px] place-items-center rounded-sm bg-sunken text-xs font-bold text-ink-2">
          {school.initials}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[13px] leading-[17px] font-semibold text-ink">{school.name}</span>
          <span lang={lang} className="text-xs leading-4 text-muted">
            {t.workspaceRole}
          </span>
        </span>
        <ChevronsUpDown aria-hidden="true" size={14} className="text-muted" />
      </button>

      {open ? (
        <div
          id={menuId}
          ref={menuRef}
          role="menu"
          aria-label={school.name}
          onKeyDown={onMenuKeyDown}
          className="absolute top-full left-0 z-50 mt-1.5 flex w-[272px] max-w-[calc(100vw-28px)] flex-col gap-0.5 rounded-md bg-surface p-1.5 shadow-float ring-1 ring-line"
        >
          <div role="group" aria-label={t.schoolGroup}>
            <p aria-hidden="true" lang={lang} className="px-2.5 pt-1.5 pb-0.5 text-xs leading-4 font-semibold text-muted">
              {t.schoolGroup}
            </p>
            <button type="button" role="menuitemradio" aria-checked="true" tabIndex={-1} onClick={closeToButton} className={ITEM}>
              <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-sm bg-sunken text-xs font-bold text-ink-2">
                {school.initials}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[13px] leading-[17px] font-semibold text-ink">{school.name}</span>{" "}
                <span lang={lang} className="text-xs leading-4 text-muted">
                  {t.workspaceRole}
                </span>
              </span>
              <Check aria-hidden="true" size={16} className="shrink-0 text-ink" />
            </button>
          </div>
          <div role="separator" className="mx-1 my-1 h-px bg-line" />
          <div role="group" aria-label={t.classesGroup}>
            <p aria-hidden="true" lang={lang} className="px-2.5 pt-1 pb-0.5 text-xs leading-4 font-semibold text-muted">
              {t.classesGroup}
            </p>
            {t.classes.map((c) => (
              <Link key={c.href} href={c.href} role="menuitem" tabIndex={-1} lang={lang} onClick={() => setOpen(false)} className={cn(ITEM, "group")}>
                <Users aria-hidden="true" size={16} className="shrink-0 text-ink-2" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[13px] leading-[17px] font-semibold text-ink">{c.name}</span>{" "}
                  <span className="text-xs leading-4 text-muted">{c.note}</span>
                </span>
                <ArrowRight
                  aria-hidden="true"
                  size={14}
                  className="shrink-0 text-line-strong transition-colors group-hover:text-ink-2 group-focus-visible:text-ink-2"
                />
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
