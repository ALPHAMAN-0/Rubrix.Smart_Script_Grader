import { Logo } from "@/components/brand/Logo";
import { FOOTER_NOTE, ISSUES_URL, REPO_URL } from "@/data/landing";
import { cn } from "@/lib/cn";
import { BAND, WRAP } from "./Section";

// No privacy policy exists yet, so the design's "Privacy" link is left out until one does.
const FOOTER_LINKS = [
  { label: "How it works", href: "#how" },
  { label: "Contact", href: ISSUES_URL },
  { label: "GitHub", href: REPO_URL },
] as const;

export function LandingFooter() {
  return (
    <footer className={cn(BAND, "bg-surface pt-9 pb-10")}>
      <div className={cn(WRAP, "flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6")}>
        <Logo size="sm" tagline="Smart Script Grader" />
        <nav aria-label="Footer">
          <ul className="flex flex-wrap items-center gap-x-7 gap-y-1">
            {FOOTER_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="inline-flex items-center text-sm font-medium text-ink-2 hover:text-ink max-md:min-h-11">
                  <span className="link-draw">{link.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-[13px] text-muted">{FOOTER_NOTE}</p>
      </div>
    </footer>
  );
}
