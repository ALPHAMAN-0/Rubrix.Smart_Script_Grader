"use client";

import { Check, CircleCheck, RotateCcw, TriangleAlert } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { Dialog } from "@/components/app/Dialog";
import { Button } from "@/components/ui/Button";
import { LanguageSwitch } from "@/components/ui/Segmented";
import { cn } from "@/lib/cn";
import { DEFAULT_SETTINGS, applyPalette, useSettings, type Palette } from "@/lib/settings";
import { clearDemoData } from "@/lib/store";

// The swatches show each palette as it is, whichever one is on, so they are fixed colours.
const PALETTES: readonly { value: Palette; title: string; note: string; swatches: string[] }[] = [
  {
    value: "colorful",
    title: "Colorful",
    note: "Bright tones for charts and stages",
    swatches: ["#2f7bff", "#00a3a3", "#ffc12e", "#e8336d", "#f2452e"],
  },
  {
    value: "classic",
    title: "Classic",
    note: "Quiet ink tones, red pen only",
    swatches: ["#15171c", "#22408f", "#646a79", "#1f7a4d", "#c8321f"],
  },
];

function Section({ title, id, children }: { title: string; id: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2.5 border-b border-line px-6 py-[18px] last:border-b-0">
      <h3 id={id} className="text-sm leading-5 font-semibold text-ink">
        {title}
      </h3>
      {children}
    </section>
  );
}

function PalettePicker() {
  const { settings, update } = useSettings();
  const headingId = useId();
  return (
    <Section title="Colour palette" id={headingId}>
      <div role="group" aria-labelledby={headingId} className="grid gap-2.5 sm:grid-cols-2">
        {PALETTES.map((palette) => {
          const on = settings.palette === palette.value;
          return (
            <button
              key={palette.value}
              type="button"
              aria-pressed={on}
              onClick={() => update({ palette: palette.value })}
              className={cn(
                "flex flex-col gap-2.5 rounded-md p-3 text-left ring-inset transition-shadow max-md:min-h-11",
                on ? "ring-2 ring-ink" : "ring-1 ring-line hover:ring-line-strong",
              )}
            >
              <span className="flex w-full items-center justify-between">
                <span aria-hidden="true" className="flex gap-1">
                  {palette.swatches.map((colour) => (
                    <span key={colour} className="size-4 rounded-full" style={{ background: colour }} />
                  ))}
                </span>
                {on ? (
                  <span aria-hidden="true" className="grid size-[18px] place-items-center rounded-full bg-ink text-white">
                    <Check size={12} strokeWidth={3} />
                  </span>
                ) : null}
              </span>
              <span className="flex flex-col gap-px">
                <span className="text-[13px] leading-[17px] font-semibold text-ink">{palette.title}</span>{" "}
                <span className="text-xs leading-4 text-muted">{palette.note}</span>
              </span>
            </button>
          );
        })}
      </div>
    </Section>
  );
}

/** Reset demo, with its confirm step inside the dialog (no window.confirm). */
function ResetDemo() {
  const headingId = useId();
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);
  // After the confirm step closes, focus goes back to the Reset demo button.
  const [backToButton, setBackToButton] = useState(false);

  const reset = () => {
    clearDemoData();
    // The saved palette is gone, so the page goes back to the default one now.
    applyPalette(DEFAULT_SETTINGS.palette);
    setConfirming(false);
    setBackToButton(true);
    setDone(true);
  };

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3 px-6 py-[18px]">
      {confirming ? (
        <>
          <h3 id={headingId} className="text-sm leading-5 font-semibold text-ink">
            Reset the demo?
          </h3>
          <p className="flex gap-2.5 rounded-[8px] bg-warn-soft p-3 text-xs leading-[17px] text-warn-text">
            <TriangleAlert aria-hidden="true" size={16} className="mt-px shrink-0 text-warn" />
            This clears everything the demo saved in this browser: marks you changed, approvals, released results, practice answers and
            messages. Settings go back to English and Colorful.
          </p>
          <div className="flex flex-wrap justify-end gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              autoFocus
              onClick={() => {
                setConfirming(false);
                setBackToButton(true);
              }}
            >
              Cancel
            </Button>
            <Button size="sm" icon={RotateCcw} onClick={reset}>
              Yes, reset demo
            </Button>
          </div>
        </>
      ) : (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 sm:flex-nowrap">
          <div className="flex min-w-[min(100%,220px)] flex-1 flex-col gap-0.5">
            <h3 id={headingId} className="text-sm leading-5 font-semibold text-ink">
              Reset demo
            </h3>
            <p className="text-xs leading-[17px] text-muted">
              Forget the marks, approvals, releases and messages this demo saved, and start again.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={RotateCcw}
            autoFocus={backToButton}
            onClick={() => {
              setDone(false);
              setConfirming(true);
            }}
          >
            Reset demo
          </Button>
        </div>
      )}
      <p role="status" className={cn("flex items-center gap-1.5 text-xs leading-4 font-semibold text-ok-text", !done && "hidden")}>
        {done ? (
          <>
            <CircleCheck aria-hidden="true" size={14} className="shrink-0 text-ok" />
            Demo reset. Everything is back to the start.
          </>
        ) : null}
      </p>
    </section>
  );
}

/** 13 Settings: interface language, colour palette and Reset demo. Everything stays in this browser. */
export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const { settings, update } = useSettings();
  const languageId = useId();

  return (
    <Dialog
      title="Settings"
      description="Saved in this browser only. Nothing is sent anywhere."
      closeLabel="Close settings"
      onClose={onClose}
      footer={
        <div className="flex justify-end border-t border-line bg-canvas px-6 py-3.5">
          <Button onClick={onClose}>Done</Button>
        </div>
      }
    >
      <Section title="Interface language" id={languageId}>
        <LanguageSwitch value={settings.language} onChange={(language) => update({ language })} className="[&>button]:min-h-8" />
        <p className="text-xs leading-[17px] text-muted">
          Changes the sidebar and the phone menu. The teacher screens stay in English in this demo; the student screens are in Bangla.
        </p>
      </Section>
      <PalettePicker />
      <ResetDemo />
    </Dialog>
  );
}
