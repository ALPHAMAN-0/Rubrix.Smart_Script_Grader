"use client";

import { ArrowLeft, Check, CircleCheck, CircleX, ListChecks, RotateCcw, Send, X } from "lucide-react";
import { useEffect, useId, useRef, type FormEvent, type RefObject } from "react";
import { Button } from "@/components/ui/Button";
import { teacher } from "@/data/demo";
import {
  newtonPracticeSet,
  practiceSetSummary,
  scorePractice,
  type ChoicePracticeQuestion,
  type NumericPracticeQuestion,
  type PracticeQuestion,
  type PracticeResult,
} from "@/data/practice";
import { EMPTY_PRACTICE, studentRoutes, type PracticeState, type StudentLanguage } from "@/data/student";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";
import { digits } from "./format";
import { StudentAppBar } from "./StudentAppBar";
import { TabBar } from "./TabBar";
import { useStudentLanguage } from "./useStudentLanguage";

/** How the student screens name the unit of a number answer. */
const UNIT_WORDS: Record<string, Record<StudentLanguage, string>> = {
  N: { bn: "নিউটনে", en: "in newtons" },
};

function copyFor(lang: StudentLanguage) {
  const n = (value: number) => digits(lang, value);
  if (lang === "en") {
    return {
      sentBy: `Sent by Ms ${teacher.firstName}`,
      title: "Practice",
      subtitle: `${practiceSetSummary.titleEn} · ${practiceSetSummary.minutesEn}`,
      source: `${practiceSetSummary.sourceEn} Answer every question, then press the button below.`,
      progress: (answered: number, total: number) => `You have answered ${n(answered)} of ${n(total)}`,
      count: (i: number, total: number) => `Question ${n(i)} of ${n(total)}`,
      numberLabel: (unit: string) => `Your answer (${UNIT_WORDS[unit]?.en ?? unit})`,
      check: "Check my answers",
      checkHint: "Questions you skip are checked too. Your answers stay on this phone.",
      score: "Your score",
      correct: "Correct",
      summary: (right: number, total: number) =>
        right === total
          ? `All ${n(total)} right. Well done!`
          : `${n(right)} of ${n(total)} right. Read the explanations below and try again.`,
      retry: "Try again",
      right: "Right answer",
      wrong: (answer: string) => `Not quite · Right answer: ${answer}`,
      skipped: (answer: string) => `Not answered · Right answer: ${answer}`,
      yours: "Your answer",
      back: "Back to the result",
      doneHint: "Your score also shows on the Me page. Trying again clears your answers.",
    };
  }
  return {
    sentBy: practiceSetSummary.sentByBn,
    title: "অনুশীলন",
    subtitle: `${practiceSetSummary.titleBn} · ${practiceSetSummary.minutesBn}`,
    source: `${practiceSetSummary.sourceBn} সব প্রশ্নের উত্তর দিয়ে নিচের বোতামে চাপ দাও।`,
    progress: (answered: number, total: number) => `${n(total)}টির মধ্যে ${n(answered)}টির উত্তর দিয়েছ`,
    count: (i: number, total: number) => `প্রশ্ন ${n(i)} / ${n(total)}`,
    numberLabel: (unit: string) => `তোমার উত্তর (${UNIT_WORDS[unit]?.bn ?? unit})`,
    check: "উত্তর মিলিয়ে দেখো",
    checkHint: "উত্তর না দেওয়া প্রশ্নও মিলিয়ে দেখানো হবে। তোমার উত্তর এই ফোনেই থাকে।",
    score: "তোমার স্কোর",
    correct: "ঠিক হয়েছে",
    summary: (right: number, total: number) =>
      right === total
        ? `${n(total)}টির মধ্যে ${n(total)}টিই ঠিক। খুব ভালো!`
        : `${n(total)}টির মধ্যে ${n(right)}টি ঠিক। ভুল প্রশ্নের ব্যাখ্যা নিচে পড়ে আবার চেষ্টা করো।`,
    retry: "আবার চেষ্টা করো",
    right: "ঠিক উত্তর",
    wrong: (answer: string) => `ঠিক হয়নি · সঠিক উত্তর: ${answer}`,
    skipped: (answer: string) => `উত্তর দাওনি · সঠিক উত্তর: ${answer}`,
    yours: "তোমার উত্তর",
    back: "ফলাফলে ফিরে যাও",
    doneHint: "তোমার স্কোর ‘আমি’ পাতাতেও দেখা যাবে। আবার চেষ্টা করলে আগের উত্তর মুছে যাবে।",
  };
}

type Copy = ReturnType<typeof copyFor>;

/** The number circles follow the result screen's colours; white digits sit on the darker "-text" tones. */
const NUMBER_TONES = ["bg-sky-text text-white", "bg-teal-text text-white", "bg-sun text-ink", "bg-berry-text text-white", "bg-pen-text text-white"];

const CARD = "rounded-[16px] border border-line bg-surface";

function rightAnswer(q: PracticeQuestion, lang: StudentLanguage): string {
  return q.kind === "choice" ? q.options[q.answer][lang] : `${digits(lang, q.answer)} ${q.unit}`;
}

interface QuestionProps {
  q: PracticeQuestion;
  index: number;
  lang: StudentLanguage;
  t: Copy;
  answer: string | undefined;
  /** Set once the answers are checked. */
  result: PracticeResult | null;
  onAnswer: (value: string) => void;
  firstInput?: RefObject<HTMLInputElement | null>;
}

function ChoiceOptions({ q, lang, t, answer, result, onAnswer, firstInput, labelledBy }: QuestionProps & { q: ChoicePracticeQuestion; labelledBy: string }) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex flex-col gap-2">
      {q.options.map((option, i) => {
        const chosen = answer === String(i);
        const right = result !== null && i === q.answer;
        const wrong = result !== null && chosen && !right;
        return (
          <label
            key={option.en}
            className={cn(
              "flex min-h-11 items-center gap-2.5 rounded-[10px] px-3 py-2.5 ring-inset",
              result === null && "cursor-pointer has-checked:bg-sunken has-checked:ring-[1.5px] has-checked:ring-ink",
              right ? "bg-ok-soft ring-[1.5px] ring-ok" : wrong ? "bg-warn-soft ring-[1.5px] ring-warn" : "ring-1 ring-line-strong",
            )}
          >
            <input
              ref={i === 0 ? firstInput : undefined}
              type="radio"
              name={`practice-${q.id}`}
              value={i}
              checked={chosen}
              disabled={result !== null}
              onChange={() => onAnswer(String(i))}
              className={cn(
                "size-[18px] shrink-0 appearance-none rounded-full border-[1.5px] border-line-strong bg-surface",
                "checked:shadow-[inset_0_0_0_3px_var(--surface)]",
                right ? "checked:border-ok checked:bg-ok" : wrong ? "checked:border-warn checked:bg-warn" : "checked:border-ink checked:bg-ink",
              )}
            />
            <span className={cn("flex-1 text-[14px]/[20px] text-ink", chosen && "font-semibold")}>{option[lang]}</span>
            {(right || wrong) && (
              <span className={cn("flex shrink-0 items-center gap-1 text-[12px]/[16px] font-semibold", right ? "text-ok-text" : "text-warn-text")}>
                {right ? <Check aria-hidden="true" size={14} /> : <X aria-hidden="true" size={14} />}
                {right ? t.right : t.yours}
              </span>
            )}
          </label>
        );
      })}
    </div>
  );
}

function NumberAnswer({ q, lang, t, answer, result, onAnswer }: QuestionProps & { q: NumericPracticeQuestion }) {
  const id = useId();
  const filled = !!answer;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px]/[18px] font-semibold text-ink">
        {t.numberLabel(q.unit)}
      </label>
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          lang={lang}
          value={answer ?? ""}
          readOnly={result !== null}
          onChange={(event) => onAnswer(event.target.value)}
          className={cn(
            "h-[46px] w-full rounded-[10px] border-[1.5px] bg-surface pr-16 pl-3.5 font-mono text-[16px] font-semibold text-ink",
            result === null ? (filled ? "border-ink" : "border-line-strong focus:border-ink") : result.correct ? "border-ok bg-ok-soft" : "border-warn bg-warn-soft",
          )}
        />
        <span aria-hidden="true" className="absolute inset-y-0 right-3.5 flex items-center gap-2 text-[14px] font-semibold text-muted">
          {q.unit}
          {result?.correct && <Check size={16} className="text-ok" />}
        </span>
      </div>
    </div>
  );
}

function ResultNote({ q, lang, t, result }: { q: PracticeQuestion; lang: StudentLanguage; t: Copy; result: PracticeResult }) {
  const title = result.correct ? t.right : result.answered ? t.wrong(rightAnswer(q, lang)) : t.skipped(rightAnswer(q, lang));
  const Icon = result.correct ? CircleCheck : CircleX;
  return (
    <div className={cn("flex gap-2.5 rounded-[10px] p-3", result.correct ? "bg-ok-soft" : "bg-warn-soft")}>
      <Icon aria-hidden="true" size={16} className={cn("mt-0.5 shrink-0", result.correct ? "text-ok-text" : "text-warn-text")} />
      <div className="flex flex-1 flex-col gap-0.5">
        <p className={cn("text-[13px]/[19px] font-semibold", result.correct ? "text-ok-text" : "text-warn-text")}>{title}</p>
        <p className="text-[13px]/[20px] text-ink-2">{lang === "bn" ? q.explanationBn : q.explanationEn}</p>
      </div>
    </div>
  );
}

function QuestionCard(props: QuestionProps) {
  const { q, index, lang, t, result } = props;
  const countId = useId();
  const promptId = useId();
  return (
    <li aria-labelledby={countId} className={cn(CARD, "flex flex-col gap-3 p-4")}>
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className={cn("grid size-7 shrink-0 place-items-center rounded-full text-[13px] leading-none font-semibold", NUMBER_TONES[index % NUMBER_TONES.length])}
        >
          {digits(lang, index + 1)}
        </span>
        <p id={countId} className="text-[12px]/[17px] font-semibold text-muted">
          {t.count(index + 1, newtonPracticeSet.length)}
        </p>
      </div>
      <p id={promptId} className="text-[15px]/[23px] font-medium text-ink">
        {lang === "bn" ? q.promptBn : q.promptEn}
      </p>
      {q.kind === "choice" ? <ChoiceOptions {...props} q={q} labelledBy={promptId} /> : <NumberAnswer {...props} q={q} />}
      {result && <ResultNote q={q} lang={lang} t={t} result={result} />}
    </li>
  );
}

/** "15 Student Practice (Mobile)": the five questions on Newton's laws the teacher sent. */
export function PracticeScreen() {
  const [lang, setLang] = useStudentLanguage();
  const [state, setState] = useStore<PracticeState>(STORE_KEYS.practice, EMPTY_PRACTICE);
  const t = copyFor(lang);
  const n = (value: number) => digits(lang, value);
  const score = scorePractice(state.answers);
  const scoreId = useId();

  // Move focus once the store has re-rendered the screen: to the score after a
  // check, to the first answer after starting again.
  const scoreHeading = useRef<HTMLHeadingElement>(null);
  const firstInput = useRef<HTMLInputElement>(null);
  const pendingFocus = useRef<"score" | "first" | null>(null);
  useEffect(() => {
    const target = pendingFocus.current === "score" ? scoreHeading.current : pendingFocus.current === "first" ? firstInput.current : null;
    if (!target) return;
    target.focus();
    pendingFocus.current = null;
  });

  function answer(id: number, value: string) {
    setState((prev) => {
      const answers = { ...prev.answers, [id]: value };
      if (value.trim() === "") delete answers[id];
      return { ...prev, answers };
    });
  }

  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    pendingFocus.current = "score";
    setState((prev) => ({ ...prev, submitted: true }));
  }

  function retry() {
    pendingFocus.current = "first";
    setState({ answers: {}, submitted: false });
  }

  return (
    <div lang={lang} className="flex w-full flex-col bg-canvas font-ui text-ink">
      <StudentAppBar lang={lang} onLangChange={setLang} />

      <main id="main" className="flex flex-col gap-4 px-4 pt-1 pb-6">
        <div className="flex flex-col gap-1">
          <p className="flex items-center gap-1.5 text-[12px]/[17px] font-medium text-muted">
            <Send aria-hidden="true" size={13} />
            {t.sentBy}
          </p>
          <h1 className="font-display text-[26px]/[34px] text-ink">{t.title}</h1>
          <p className="text-[13px]/[18px] text-ink-2">{t.subtitle}</p>
        </div>

        {state.submitted ? (
          <section aria-labelledby={scoreId} className="flex flex-col gap-3 rounded-[16px] border border-sky bg-sky-soft p-5">
            <div className="flex items-end justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <h2 id={scoreId} ref={scoreHeading} tabIndex={-1} className="text-[13px]/[18px] font-semibold text-muted">
                  {t.score}
                </h2>
                <p className="flex items-end gap-1.5">
                  <span className="text-[48px]/[53px] font-semibold text-ink">{n(score.correct)}</span>
                  <span className="text-[20px]/[32px] font-medium text-muted">{`/ ${n(score.total)}`}</span>
                </p>
              </div>
              <div className="flex flex-col items-end gap-0.5">
                <p className="text-[13px]/[18px] font-semibold text-muted">{t.correct}</p>
                <p className="text-[32px]/[38px] font-semibold text-ink">{`${n(score.percent)}%`}</p>
              </div>
            </div>
            <div aria-hidden="true" className="flex gap-1">
              {score.results.map((r) => (
                <span key={r.id} className={cn("h-1.5 flex-1 rounded-[3px]", r.correct ? "bg-ok" : "bg-warn")} />
              ))}
            </div>
            <p className="text-[13px]/[20px] text-ink-2">{t.summary(score.correct, score.total)}</p>
            <Button variant="secondary" size="lg" icon={RotateCcw} onClick={retry} className="w-full rounded-[10px]! min-h-11!">
              {t.retry}
            </Button>
          </section>
        ) : (
          <div className="flex flex-col gap-2.5 rounded-[16px] border border-sky bg-sky-soft p-4">
            <p className="text-[13px]/[20px] text-ink-2">{t.source}</p>
            <div aria-hidden="true" className="flex gap-1">
              {score.results.map((r) => (
                <span key={r.id} className={cn("h-1.5 flex-1 rounded-[3px]", r.answered ? "bg-ink" : "bg-surface")} />
              ))}
            </div>
            <p className="text-[12px]/[17px] font-semibold text-ink">{t.progress(score.answered, score.total)}</p>
          </div>
        )}

        <form onSubmit={check} className="flex flex-col gap-4">
          <ol className="flex flex-col gap-4">
            {newtonPracticeSet.map((q, i) => (
              <QuestionCard
                key={q.id}
                q={q}
                index={i}
                lang={lang}
                t={t}
                answer={state.answers[q.id]}
                result={state.submitted ? score.results[i] : null}
                onAnswer={(value) => answer(q.id, value)}
                firstInput={i === 0 ? firstInput : undefined}
              />
            ))}
          </ol>

          <div className="flex flex-col items-center gap-2.5 pt-1">
            {state.submitted ? (
              <Button href={studentRoutes.result} variant="secondary" size="lg" icon={ArrowLeft} className="w-full rounded-[12px]!">
                {t.back}
              </Button>
            ) : (
              <Button type="submit" size="lg" icon={ListChecks} className="w-full rounded-[12px]!">
                {t.check}
              </Button>
            )}
            <p className="text-center text-[12px]/[17px] text-muted">{state.submitted ? t.doneHint : t.checkHint}</p>
          </div>
        </form>
      </main>

      <TabBar lang={lang} current="practice" />
    </div>
  );
}
