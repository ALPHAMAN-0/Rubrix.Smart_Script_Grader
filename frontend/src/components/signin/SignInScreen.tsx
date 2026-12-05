import Link from "next/link";
import { ArrowLeft, ArrowRight, FlaskConical, Info } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { nusrat, school, teacher } from "@/data/demo";
import { landing } from "@/data/landing";
import { cn } from "@/lib/cn";

/** The two demo accounts. Each one is only a link: there is nothing to type and nothing to send. */
const CHOICES = [
  {
    key: "teacher",
    href: "/teacher/",
    title: "Continue as teacher",
    detail: `${teacher.name} · ${school.name}`,
    initials: teacher.initials,
    initialsLang: undefined,
    avatar: "bg-sky-soft text-sky-text text-[15px]",
  },
  {
    key: "student",
    href: "/student/",
    title: "Continue as student",
    detail: `${nusrat.name}, Roll ${nusrat.roll}`,
    initials: nusrat.initialBn,
    initialsLang: "bn",
    avatar: "bg-berry-soft text-berry-text text-[17px]",
  },
] as const;

export const HONEST_NOTE =
  "This demo has no accounts and no passwords. Nothing is sent anywhere: what you change stays in this browser.";

/** "10 Sign In": a frontend-only demo sign-in. Two clear choices, no form. */
export function SignInScreen() {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="px-5 md:px-8 lg:px-12">
        <div className="mx-auto flex h-[76px] w-full max-w-[1200px] items-center justify-between gap-4">
          <Logo />
          <Button href="/" variant="ghost" icon={ArrowLeft}>
            Back to home
          </Button>
        </div>
      </header>

      <main id="main" className="flex flex-1 flex-col items-center justify-center gap-5 px-5 pt-6 pb-14">
        <section
          aria-labelledby="signin-title"
          className="flex w-full max-w-[560px] flex-col gap-7 rounded-[16px] bg-surface p-6 shadow-card ring-1 ring-line ring-inset sm:p-10"
        >
          <div className="flex flex-col gap-3">
            <p className="inline-flex w-fit items-center gap-[5px] rounded-full bg-sunken py-[3px] pr-[9px] pl-[7px] text-xs leading-4 font-semibold text-ink-2">
              <FlaskConical aria-hidden="true" size={13} />
              Demo
            </p>
            <h1
              id="signin-title"
              className="font-display text-[34px] leading-[42px] text-ink sm:text-[40px] sm:leading-[48px]"
            >
              Sign in to Rubrix
            </h1>
            <p className="text-[17px] leading-[27px] text-ink-2">
              Choose who you want to be. Each demo account opens with the same sample exam, so you can try every screen.
            </p>
          </div>

          <ul aria-label="Demo accounts" className="flex flex-col gap-3">
            {CHOICES.map((choice) => (
              <li key={choice.key}>
                <Link
                  href={choice.href}
                  className="lift group flex items-center gap-4 rounded-[12px] bg-surface px-4 py-4 ring-1 ring-line-strong ring-inset transition-shadow hover:shadow-chip hover:ring-ink-2/50 sm:px-5"
                >
                  <span
                    aria-hidden="true"
                    lang={choice.initialsLang}
                    className={cn("grid size-11 shrink-0 place-items-center rounded-full font-bold", choice.avatar)}
                  >
                    {choice.initials}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[17px] leading-6 font-semibold text-ink">{choice.title}</span>{" "}
                    <span className="text-sm leading-5 text-ink-2">{choice.detail}</span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    size={20}
                    className="shrink-0 text-ink-2 transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            ))}
          </ul>

          <p className="flex gap-2.5 rounded-[10px] bg-sunken px-3.5 py-3 text-sm leading-5 text-ink-2">
            <Info aria-hidden="true" size={16} className="mt-0.5 shrink-0" />
            <span>{HONEST_NOTE}</span>
          </p>
        </section>

        <p className="text-center text-[13px] text-muted">{landing.en.footer.note}</p>
      </main>
    </div>
  );
}
