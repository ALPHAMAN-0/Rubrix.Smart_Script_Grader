"use client";

import { Info, MessageCircle, Send } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";

/**
 * "Questions about your marks? Tell your teacher." The form is real enough to
 * try, but this static demo has no server: submitting only says so.
 */
export function AskTeacher() {
  const [open, setOpen] = useState(false);
  const [tried, setTried] = useState(false);
  const formId = useId();
  const fieldId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTried(true);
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
        <span className="link-draw">নম্বর নিয়ে প্রশ্ন আছে? শিক্ষককে জানাও</span>
      </button>

      {open && (
        <form
          id={formId}
          onSubmit={handleSubmit}
          className="flex w-full flex-col gap-2 rounded-[14px] border border-line bg-surface p-4"
        >
          <label htmlFor={fieldId} className="text-[13px]/[18px] font-semibold text-ink">
            শিক্ষককে তোমার প্রশ্ন লেখো
          </label>
          <textarea
            id={fieldId}
            rows={3}
            required
            className="w-full resize-y rounded-[10px] border border-line-strong bg-surface px-3 py-2 text-[14px]/[21px] text-ink"
          />
          <Button type="submit" size="lg" icon={Send} className="self-end rounded-[10px]! min-h-11!">
            পাঠাও
          </Button>
          <p role="status" className="text-[13px]/[19px] text-ink-2">
            {tried && (
              <span className="flex gap-2 rounded-[10px] bg-sunken p-3">
                <Info aria-hidden="true" size={16} className="mt-0.5 shrink-0" />
                এই ডেমো কোনো বার্তা পাঠায় না। তোমার লেখা কোথাও যায়নি, শিক্ষকের কাছেও না।
              </span>
            )}
          </p>
        </form>
      )}
    </>
  );
}
