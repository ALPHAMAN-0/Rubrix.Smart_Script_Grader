"use client";

import Link from "next/link";
import { ArrowRight, CircleCheck, MessageCircle, Send } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { formatSentAt, NO_MESSAGES, studentRoutes, type StudentLanguage, type StudentMessage } from "@/data/student";
import { useStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";
import { cn } from "@/lib/cn";
import { TAP_44 } from "./format";

const COPY = {
  bn: {
    toggle: "নম্বর নিয়ে প্রশ্ন আছে? শিক্ষককে জানাও",
    label: "শিক্ষককে তোমার প্রশ্ন লেখো",
    send: "পাঠাও",
    saved: (time: string) => `প্রশ্নটি এই ফোনে রাখা হলো · ${time}`,
    honest: "এই ডেমো কোনো বার্তা পাঠায় না, তাই শিক্ষকের কাছে এখনো যায়নি। তোমার সব প্রশ্ন ‘আমি’ পাতায় রাখা আছে।",
    list: "আমার প্রশ্নগুলো দেখো",
  },
  en: {
    toggle: "Questions about your marks? Tell your teacher",
    label: "Write your question for your teacher",
    send: "Send",
    saved: (time: string) => `Your question is kept on this phone · ${time}`,
    honest: "This demo sends no messages, so your teacher has not received it. All your questions are on the Me page.",
    list: "See my questions",
  },
} as const;

/**
 * "Questions about your marks? Tell your teacher." This static demo has no
 * server: the question is kept in this browser (STORE_KEYS.messages), listed
 * on the profile, and the screen says so.
 */
export function AskTeacher({ question, lang = "bn" }: { question: number; lang?: StudentLanguage }) {
  const t = COPY[lang];
  const [, setMessages] = useStore(STORE_KEYS.messages, NO_MESSAGES);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const formId = useId();
  const fieldId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const words = text.trim();
    if (!words) return;
    const message: StudentMessage = { question, text: words, sentAt: new Date().toISOString() };
    setMessages((prev) => [...prev, message]);
    setText("");
    setSavedAt(message.sentAt);
  }

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={formId}
        onClick={() => setOpen(!open)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-sm px-1 text-[13px]/[18px] font-semibold text-ink-2 hover:text-ink"
      >
        <MessageCircle aria-hidden="true" size={16} />
        <span className="link-draw">{t.toggle}</span>
      </button>

      {open && (
        <form id={formId} onSubmit={handleSubmit} className="flex w-full flex-col gap-2 rounded-[14px] border border-line bg-surface p-4">
          <label htmlFor={fieldId} className="text-[13px]/[18px] font-semibold text-ink">
            {t.label}
          </label>
          <textarea
            id={fieldId}
            rows={3}
            required
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="w-full resize-y rounded-[10px] border border-line-strong bg-surface px-3 py-2 text-[14px]/[21px] text-ink"
          />
          <Button type="submit" size="lg" icon={Send} className="self-end rounded-[10px]! min-h-11!">
            {t.send}
          </Button>
          <div role="status" className="text-[13px]/[19px]">
            {savedAt && (
              <div className="flex gap-2.5 rounded-[10px] bg-ok-soft p-3">
                <CircleCheck aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-ok-text" />
                <div className="flex flex-1 flex-col gap-1">
                  <p className="font-semibold text-ink">{t.saved(formatSentAt(savedAt, lang))}</p>
                  <p className="text-ink-2">{t.honest}</p>
                  <Link
                    href={studentRoutes.me}
                    className={cn(TAP_44, "inline-flex min-h-8 items-center gap-1 self-start font-semibold text-ink underline underline-offset-2")}
                  >
                    {t.list}
                    <ArrowRight aria-hidden="true" size={14} />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </form>
      )}
    </>
  );
}
