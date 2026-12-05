import { Play } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { annualExam } from "@/data/demo";
import { REPO_URL } from "@/data/landing";
import { cn } from "@/lib/cn";
import { GithubIcon } from "./GithubIcon";
import { BAND, WRAP } from "./Section";

const CTA_BUTTON = "min-h-[52px]! rounded-md! text-base!";

export function CtaBand() {
  return (
    <section aria-labelledby="cta-title" className={cn(BAND, "bg-ballpoint py-16 xl:py-20")}>
      <div className={cn(WRAP, "flex flex-col gap-8 xl:flex-row xl:items-center xl:justify-between xl:gap-12")}>
        <div className="flex max-w-[680px] flex-col gap-3.5">
          <h2 id="cta-title" className="font-display text-[34px] leading-[42px] text-white md:text-[44px] md:leading-[53px]">
            See it on a real exam
          </h2>
          <p className="text-[17px] leading-7 text-sky-soft">
            Open a sample {annualExam.subject} exam with {annualExam.scripts} marked scripts. Review one, change a mark, and see
            exactly what the student receives.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button href="/teacher/review/" variant="sun" size="lg" icon={Play} className={CTA_BUTTON}>
            Open the demo exam
          </Button>
          <Button href={REPO_URL} variant="outline-light" size="lg" icon={GithubIcon} className={CTA_BUTTON}>
            View the project
          </Button>
        </div>
      </div>
    </section>
  );
}
