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

/** "01 Landing Page": the public front door to the demo. */
export function LandingPage() {
  return (
    <>
      <LandingNav />
      {/* overflow-x-clip: a safety net so the tilted page and the phones never scroll the document sideways. */}
      <main id="main" className="overflow-x-clip">
        <LandingHero />
        <ProblemSection />
        <HowItWorks />
        <TeachersSection />
        <BanglaSection />
        <StudentsSection />
        <ImpactSection />
        <CtaBand />
      </main>
      <LandingFooter />
    </>
  );
}
