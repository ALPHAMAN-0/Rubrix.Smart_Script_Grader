import type { Lang } from "@/data/landing";
import { BanglaSection } from "./BanglaSection";
import { CtaBand } from "./CtaBand";
import { HowItWorks } from "./HowItWorks";
import { ImpactSection } from "./ImpactSection";
import { LandingFooter } from "./LandingFooter";
import { LandingHero } from "./LandingHero";
import { LandingNav } from "./LandingNav";
import { ProblemSection } from "./ProblemSection";
import { StudentsSection } from "./StudentsSection";
import { TeachersSection } from "./TeachersSection";

/**
 * "01 Landing Page" (/) and "09 Landing Page (Bangla)" (/bn/): the public front door to the demo.
 * The root layout fixes <html lang="en">, so the Bangla page sets lang on its own landmarks.
 */
export function LandingPage({ lang = "en" }: { lang?: Lang }) {
  const pageLang = lang === "en" ? undefined : lang;
  return (
    <>
      <LandingNav lang={lang} />
      {/* overflow-x-clip: a safety net so the tilted page and the phones never scroll the document sideways. */}
      <main id="main" lang={pageLang} className="overflow-x-clip">
        <LandingHero lang={lang} />
        <ProblemSection lang={lang} />
        <HowItWorks lang={lang} />
        <TeachersSection lang={lang} />
        <BanglaSection lang={lang} />
        <StudentsSection lang={lang} />
        <ImpactSection lang={lang} />
        <CtaBand lang={lang} />
      </main>
      <LandingFooter lang={lang} />
    </>
  );
}
