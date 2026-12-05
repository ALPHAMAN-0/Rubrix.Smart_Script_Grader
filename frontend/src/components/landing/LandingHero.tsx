import type { CSSProperties } from "react";
import { ArrowDown, Camera, Languages, PenLine, Play, ScanText, UserCheck } from "lucide-react";
import { ScriptSheet } from "@/components/script/ScriptSheet";
import { Button } from "@/components/ui/Button";
import { q3 } from "@/data/demo";
import { hero } from "@/data/landing";
import { cn } from "@/lib/cn";
import { HeroMarkCard } from "./HeroMarkCard";
import { BAND, WRAP } from "./Section";

const FACTS = [
  { icon: Camera, tone: "text-sky", label: "Phone photos or scans" },
  { icon: Languages, tone: "text-teal", label: "Bangla and English" },
  { icon: UserCheck, tone: "text-ok", label: "You approve every mark" },
] as const;

const enter = (ms: number) => ({ "--enter-delay": `${ms}ms` }) as CSSProperties;

function HeroCopy() {
  return (
    <div data-enter style={enter(0)} className="flex w-full max-w-[640px] flex-col gap-6 xl:w-[540px] xl:max-w-none xl:shrink-0">
      <p className="inline-flex w-fit items-center gap-[5px] rounded-full bg-sunken py-[3px] pr-[9px] pl-[7px] text-xs leading-4 font-semibold text-ink-2">
        <PenLine aria-hidden="true" size={13} />
        {hero.eyebrow}
      </p>

      <h1
        id="hero-title"
        className="pb-2 font-display text-[38px] leading-[46px] tracking-[-0.5px] text-ink sm:text-[48px] sm:leading-[56px] md:text-[56px] md:leading-[63px]"
      >
        <span className="block">Handwritten scripts,</span>{" "}
        <span className="block">
          marked with{" "}
          <span className="relative inline-block">
            reasons.
            <span
              aria-hidden="true"
              className="pen-draw absolute top-full left-0 h-1 w-full origin-top-left rotate-1 rounded-[2px] bg-pen"
              style={{ "--pen-delay": "520ms" } as CSSProperties}
            />
          </span>
        </span>
      </h1>

      <p className="text-[17px] leading-7 text-ink-2 md:text-[19px] md:leading-[30px]">{hero.sub}</p>
      <p lang="bn" className="text-base leading-7 text-muted md:text-[17px] md:leading-[29px]">
        {hero.subBn}
      </p>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Button href="/teacher/" size="lg" icon={Play} className="text-base!">
          Try the demo exam
        </Button>
        <Button href="#how" variant="secondary" size="lg" icon={ArrowDown} className="text-base!">
          See how it works
        </Button>
      </div>

      <ul aria-label="What Rubrix works with" className="flex flex-wrap items-center gap-x-[18px] gap-y-2 pt-3">
        {FACTS.map(({ icon: Icon, tone, label }) => (
          <li key={label} className="flex items-center gap-[7px] text-[13px] font-medium whitespace-nowrap text-ink-2">
            <Icon aria-hidden="true" size={16} className={tone} />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/*
 * The blue panel with Nusrat's tilted page, the suggested-marks card and the
 * OCR chip. From md up it is laid out as in the design (596 x 640); on phones
 * the pieces stack inside the panel so nothing runs off the screen.
 */
function HeroVisual() {
  return (
    <div data-enter style={enter(140)} className="w-full max-w-[596px] xl:max-w-none xl:min-w-0 xl:flex-1">
      <div className="relative flex flex-col p-4 pt-6 md:block md:h-[640px] md:p-0">
        <div aria-hidden="true" className="absolute inset-0 rounded-[24px] bg-sky" />
        <div className="relative origin-top-left -rotate-[1.2deg] max-md:origin-center md:absolute md:top-[30px] md:left-[52px] md:w-[448px]">
          <ScriptSheet animate />
        </div>
        <HeroMarkCard className="relative z-10 -mt-24 ml-auto w-[270px] max-w-full md:absolute md:top-[360px] md:right-5 md:mt-0" />
        <p
          className={cn(
            "relative z-20 mt-3 inline-flex w-fit items-center gap-2 rounded-[20px] bg-surface px-3 py-2 shadow-card ring-1 ring-line ring-inset",
            "md:absolute md:top-[572px] md:left-6 md:mt-0",
          )}
        >
          <ScanText aria-hidden="true" size={15} className="text-ink-2" />
          <span className="text-[13px] font-semibold text-ink">Handwriting read</span>
          <span className="font-mono text-xs text-muted">{q3.handwritingConfidence}% sure</span>
        </p>
      </div>
    </div>
  );
}

export function LandingHero() {
  return (
    <section aria-labelledby="hero-title" className={cn(BAND, "pt-10 pb-16 md:pt-14 md:pb-20 xl:pt-[72px] xl:pb-24")}>
      <div className={cn(WRAP, "flex flex-col items-center gap-12 xl:flex-row xl:gap-16")}>
        <HeroCopy />
        <HeroVisual />
      </div>
    </section>
  );
}
