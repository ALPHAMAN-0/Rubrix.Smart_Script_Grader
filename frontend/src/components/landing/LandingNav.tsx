"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LogIn, Menu, Play, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { BANGLA_COMING_SOON, sectionLinks } from "@/data/landing";
import { cn } from "@/lib/cn";
import { BAND, WRAP } from "./Section";

/*
 * There is no Bangla landing page yet. The বাংলা item is an honest toggle:
 * pressing it shows a short note that the Bangla version is coming.
 */
function BanglaToggle({ pressed, onToggle, className }: { pressed: boolean; onToggle: () => void; className?: string }) {
  return (
    <button
      type="button"
      lang="bn"
      aria-pressed={pressed}
      onClick={onToggle}
      className={cn(
        "min-h-[38px] rounded-sm px-2.5 text-[15px] font-semibold text-ink-2 transition-colors hover:bg-sunken max-lg:min-h-11",
        "aria-pressed:bg-sunken aria-pressed:text-ink",
        className,
      )}
    >
      বাংলা
    </button>
  );
}

function ComingSoon({ show, className }: { show: boolean; className?: string }) {
  return (
    <div role="status">
      {show && (
        <p lang="bn" className={cn("rounded-md bg-ink px-3 py-2 text-[13px] leading-5 font-medium text-white shadow-float", className)}>
          {BANGLA_COMING_SOON}
        </p>
      )}
    </div>
  );
}

export function LandingNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [banglaNote, setBanglaNote] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const toggleBangla = () => setBanglaNote((v) => !v);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-sm">
      <div className={BAND}>
        <div className={cn(WRAP, "flex h-[75px] items-center justify-between gap-4")}>
          <Logo />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-6 xl:gap-8">
              {sectionLinks.map((link) => (
                <li key={link.id}>
                  <a href={`#${link.id}`} className="link-draw py-1 text-[15px] font-medium whitespace-nowrap text-ink-2 hover:text-ink">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <div className="relative hidden lg:block">
              <BanglaToggle pressed={banglaNote} onToggle={toggleBangla} />
              <ComingSoon show={banglaNote} className="absolute top-full right-0 mt-2 w-max" />
            </div>
            <div className="hidden lg:block">
              <Button href="/teacher/" variant="ghost" icon={LogIn}>
                Sign in
              </Button>
            </div>
            <Button href="/teacher/" icon={Play}>
              Try the demo
            </Button>
            <button
              ref={menuButton}
              type="button"
              aria-expanded={menuOpen}
              aria-controls={panelId}
              onClick={() => setMenuOpen((v) => !v)}
              className="-mr-2 grid size-11 place-items-center rounded-sm text-ink transition-colors hover:bg-sunken lg:hidden"
            >
              {menuOpen ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
              <span className="sr-only">Menu</span>
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div id={panelId} className={cn(BAND, "border-t border-line bg-surface pt-2 pb-5 shadow-card lg:hidden")}>
          <div className={WRAP}>
            <nav aria-label="Sections">
              <ul className="flex flex-col">
                {sectionLinks.map((link) => (
                  <li key={link.id} className="border-b border-line">
                    <a
                      href={`#${link.id}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-12 items-center text-base font-medium text-ink-2 hover:text-ink"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-4 flex items-center gap-3">
              <Button href="/teacher/" variant="secondary" icon={LogIn}>
                Sign in
              </Button>
              <BanglaToggle pressed={banglaNote} onToggle={toggleBangla} />
            </div>
            <ComingSoon show={banglaNote} className="mt-3 w-fit" />
          </div>
        </div>
      )}
    </header>
  );
}
