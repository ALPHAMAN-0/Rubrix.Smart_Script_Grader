"use client";

import { useId, useState, type FormEvent } from "react";
import { Flag } from "lucide-react";
import { Dialog } from "@/components/app/Dialog";
import { Button } from "@/components/ui/Button";
import { nusrat } from "@/data/demo";
import { FLAG_REASONS, OTHER_REASON } from "@/data/review";
import { cn } from "@/lib/cn";

interface FlagDialogProps {
  /** The reason saved with the flag, when the script is flagged already. */
  current?: string;
  onSave: (reason: string) => void;
  onClose: () => void;
}

const PRESETS: readonly string[] = FLAG_REASONS.filter((r) => r.label !== OTHER_REASON).map((r) => r.label);

/** "05e Flag Script": why the teacher sets this script aside. The flag stays until it is removed. */
export function FlagDialog({ current, onSave, onClose }: FlagDialogProps) {
  const formId = useId();
  const otherId = useId();
  const errorId = useId();
  const [choice, setChoice] = useState<string | null>(current ? (PRESETS.includes(current) ? current : OTHER_REASON) : null);
  const [other, setOther] = useState(current && !PRESETS.includes(current) ? current : "");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!choice) return setError("Choose why you are flagging this script.");
    const reason = choice === OTHER_REASON ? other.trim() : choice;
    if (!reason) return setError("Say what is wrong.");
    onSave(reason);
  };

  const pick = (label: string) => {
    setChoice(label);
    setError(null);
  };

  return (
    <Dialog
      title="Flag this script"
      description={`${nusrat.name} · Roll ${nusrat.roll}. The flag stays on the script until you remove it.`}
      onClose={onClose}
      footer={
        <div className="flex shrink-0 justify-end gap-2.5 border-t border-line bg-canvas px-6 py-3.5">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId} size="sm" icon={Flag}>
            {current ? "Save flag" : "Flag script"}
          </Button>
        </div>
      }
    >
      <form id={formId} noValidate onSubmit={submit} className="flex flex-col gap-2.5 px-6 py-[18px]">
        <fieldset className="flex flex-col gap-2.5" aria-describedby={error ? errorId : undefined}>
          <legend className="mb-2.5 text-sm leading-[19px] font-semibold text-ink">Why are you flagging it?</legend>
          {FLAG_REASONS.map(({ label, hint }) => {
            const checked = choice === label;
            return (
              <label
                key={label}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-[8px] px-3 py-2.5 ring-inset transition-shadow has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
                  checked ? "ring-2 ring-ink" : "ring-1 ring-line hover:ring-line-strong",
                )}
              >
                <input
                  type="radio"
                  name={`${formId}-reason`}
                  value={label}
                  checked={checked}
                  onChange={() => pick(label)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn("size-4 shrink-0 rounded-full bg-surface", checked ? "border-[5px] border-ink" : "border-[1.5px] border-line-strong")}
                />
                <span className="flex min-w-0 flex-col gap-px">
                  <span className="text-sm leading-[19px] font-semibold text-ink">{label}</span>
                  <span className="text-xs leading-4 text-muted">{hint}</span>
                </span>
              </label>
            );
          })}
        </fieldset>

        {choice === OTHER_REASON && (
          <div className="flex flex-col gap-1.5 pt-0.5">
            <label htmlFor={otherId} className="text-[13px] leading-[17px] font-semibold text-ink">
              What is wrong?
            </label>
            <input
              id={otherId}
              type="text"
              value={other}
              autoFocus={!current}
              onChange={(e) => {
                setOther(e.target.value);
                setError(null);
              }}
              aria-invalid={error !== null && !other.trim()}
              aria-describedby={error ? errorId : undefined}
              className="min-h-10 w-full rounded-[8px] bg-surface px-3 text-sm leading-5 text-ink ring-1 ring-line-strong ring-inset focus:ring-2 focus:ring-ink-2"
            />
          </div>
        )}

        {error && (
          <p id={errorId} role="alert" className="text-xs leading-4 font-semibold text-warn-text">
            {error}
          </p>
        )}
      </form>
    </Dialog>
  );
}
