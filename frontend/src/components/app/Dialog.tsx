"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type KeyboardEvent, type MouseEvent, type ReactNode, type SyntheticEvent } from "react";
import { cn } from "@/lib/cn";

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

const VARIANTS = {
  // Settings and other small dialogs: centred card over the dimmed page.
  center:
    "m-auto w-[min(480px,calc(100vw-32px))] max-w-none max-h-[calc(100dvh-32px)] rounded-[16px] backdrop:bg-ink/40 transition-[opacity,translate] duration-200 starting:translate-y-2 starting:opacity-0",
  // The student panel: a full-height sheet on the right.
  drawer:
    "my-0 mr-0 ml-auto h-dvh max-h-none w-[min(440px,100vw)] max-w-none backdrop:bg-ink/35 transition-[opacity,translate] duration-200 starting:translate-x-6 starting:opacity-0",
} as const;

interface DialogProps {
  /** The h2 at the top; it names the dialog. Leave it out when the content brings its own heading. */
  title?: ReactNode;
  description?: ReactNode;
  /** The id of the content's own heading, when there is no `title`. */
  labelledBy?: string;
  onClose: () => void;
  closeLabel?: string;
  variant?: keyof typeof VARIANTS;
  /** Where focus goes on close when nothing on the page opened the dialog (it opened from the address). */
  returnFocus?: () => HTMLElement | null;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * A modal dialog on the native <dialog>: the page behind is inert, Tab stays inside,
 * Escape and a click on the backdrop close it, and focus goes back to what opened it.
 * Mount it to open it, unmount it to close it.
 */
export function Dialog({
  title,
  description,
  labelledBy,
  onClose,
  closeLabel = "Close",
  variant = "center",
  returnFocus,
  footer,
  children,
  className,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const pressedBackdrop = useRef(false);
  const returnFocusRef = useRef(returnFocus);

  useEffect(() => {
    returnFocusRef.current = returnFocus;
  });

  useEffect(() => {
    const dialog = ref.current!;
    const active = document.activeElement;
    const opener = active instanceof HTMLElement && active !== document.body ? active : null;
    // jsdom has no showModal; the open attribute still shows the dialog there.
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    closeRef.current?.focus();

    const body = document.body;
    const overflow = body.style.overflow;
    body.style.overflow = "hidden";

    return () => {
      body.style.overflow = overflow;
      if (typeof dialog.close === "function" && dialog.open) dialog.close();
      const target = opener?.isConnected ? opener : (returnFocusRef.current?.() ?? null);
      target?.focus();
    };
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === "Escape") {
      // Keep the key from also closing the phone menu behind the dialog.
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab") return;
    const dialog = e.currentTarget;
    const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => !el.closest("[hidden],[inert]"));
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const current = document.activeElement;
    if (e.shiftKey && (current === first || !dialog.contains(current))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (current === last || !dialog.contains(current))) {
      e.preventDefault();
      first.focus();
    }
  };

  // The native Escape path (and the browser's close request): React owns the open state.
  const onCancel = (e: SyntheticEvent<HTMLDialogElement>) => {
    e.preventDefault();
    onClose();
  };

  // A click on the dimmed backdrop lands on the <dialog> itself; the content fills it entirely.
  const onMouseDown = (e: MouseEvent<HTMLDialogElement>) => {
    pressedBackdrop.current = e.target === e.currentTarget;
  };
  const onClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (pressedBackdrop.current && e.target === e.currentTarget) onClose();
    pressedBackdrop.current = false;
  };

  return (
    <dialog
      ref={ref}
      aria-modal="true"
      aria-labelledby={title ? titleId : labelledBy}
      onKeyDown={onKeyDown}
      onCancel={onCancel}
      onMouseDown={onMouseDown}
      onClick={onClick}
      className={cn("overflow-hidden bg-surface p-0 text-ink shadow-float", VARIANTS[variant], className)}
    >
      <div className={cn("relative flex flex-col", variant === "drawer" ? "h-full" : "max-h-[calc(100dvh-32px)]")}>
        {title ? (
          <div className="flex flex-col gap-0.5 border-b border-line py-4 pr-16 pl-6 sm:pt-5">
            <h2 id={titleId} className="font-display text-2xl leading-[29px] text-ink">
              {title}
            </h2>
            {description ? <p className="text-xs leading-4 text-muted">{description}</p> : null}
          </div>
        ) : null}
        <button
          ref={closeRef}
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className={cn(
            "absolute right-5 grid size-8 place-items-center rounded-sm text-ink-2 ring-1 ring-line ring-inset transition-colors hover:bg-canvas hover:text-ink max-md:size-11",
            title ? "top-4 sm:top-5" : "top-4",
          )}
        >
          <X aria-hidden="true" size={16} />
        </button>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer}
      </div>
    </dialog>
  );
}
