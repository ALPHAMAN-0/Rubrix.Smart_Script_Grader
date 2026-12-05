"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { LogIn, Menu, Play, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { landing, SIGN_IN_PATH, TEACHER_PATH, type Lang } from "@/data/landing";
import { cn } from "@/lib/cn";
import { BAND, WRAP } from "./Section";

/** বাংলা on the English page, English on the Bangla page: a plain link to the other page. */
function LanguageLink({ lang }: { lang: Lang }) {
  const other = landing[lang].nav.other;
  return (
    <Link
      href={other.href}
      lang={other.lang}
      hrefLang={other.lang}
      className="inline-flex min-h-[38px] items-center rounded-sm px-2.5 text-[15px] font-semibold text-ink-2 transition-colors hover:bg-sunken hover:text-ink max-lg:min-h-11"
    >
      {other.label}
    </Link>
  );
}

export function LandingNav({ lang = "en" }: { lang?: Lang }) {
  const t = landing[lang].nav;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const panelId = useId();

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
    <header lang={lang === "en" ? undefined : lang} className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-sm">
      <div className={BAND}>
        <div className={cn(WRAP, "flex h-[75px] items-center justify-between gap-4")}>
          {/* The logo's accessible name is English. */}
          <span lang="en" className="contents">
            <Logo />
          </span>

          <nav aria-label={t.mainLabel} className="hidden lg:block">
            <ul className="flex items-center gap-6 xl:gap-8">
              {t.links.map((link) => (
                <li key={link.id}>
                  <a href={`#${link.id}`} className="link-draw py-1 text-[15px] font-medium whitespace-nowrap text-ink-2 hover:text-ink">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden lg:block">
              <LanguageLink lang={lang} />
            </div>
            <div className="hidden lg:block">
              <Button href={SIGN_IN_PATH} variant="ghost" icon={LogIn}>
                {t.signIn}
              </Button>
            </div>
            <Button href={TEACHER_PATH} icon={Play}>
              {t.demo}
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
              <span className="sr-only">{t.menu}</span>
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div id={panelId} className={cn(BAND, "border-t border-line bg-surface pt-2 pb-5 shadow-card lg:hidden")}>
          <div className={WRAP}>
            <nav aria-label={t.sectionsLabel}>
              <ul className="flex flex-col">
                {t.links.map((link) => (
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
              <Button href={SIGN_IN_PATH} variant="secondary" icon={LogIn}>
                {t.signIn}
              </Button>
              <LanguageLink lang={lang} />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
