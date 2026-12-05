import { Logo } from "@/components/brand/Logo";
import { ISSUES_URL, landing, REPO_URL, type Lang } from "@/data/landing";
import { cn } from "@/lib/cn";
import { BAND, WRAP } from "./Section";

export function LandingFooter({ lang = "en" }: { lang?: Lang }) {
  const t = landing[lang].footer;
  // No privacy policy exists yet, so the design's "Privacy" link is left out until one does.
  const links = [
    { label: t.how, href: "#how" },
    { label: t.contact, href: ISSUES_URL },
    { label: t.github, href: REPO_URL },
  ];
  return (
    <footer lang={lang === "en" ? undefined : lang} className={cn(BAND, "bg-surface pt-9 pb-10")}>
      <div className={cn(WRAP, "flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6")}>
        <Logo size="sm" tagline={t.tagline} />
        <nav aria-label={t.label}>
          <ul className="flex flex-wrap items-center gap-x-7 gap-y-1">
            {links.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="inline-flex items-center text-sm font-medium text-ink-2 hover:text-ink max-md:min-h-11">
                  <span className="link-draw">{link.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-[13px] text-muted">{t.note}</p>
      </div>
    </footer>
  );
}
