import { Check, Smartphone, Sparkle } from "lucide-react";
import { cleanupPreview } from "@/data/upload";
import { cn } from "@/lib/cn";

const RULE_TOPS = [22, 34, 46, 58, 70, 82, 94, 106, 118];
const INK_STROKES = [
  { top: 17, width: 62 },
  { top: 29, width: 70 },
  { top: 41, width: 48 },
  { top: 65, width: 56 },
  { top: 77, width: 66 },
  { top: 89, width: 40 },
];

/** A 96 x 132 ruled page with six lines of writing, drawn as in the design. */
function MiniPage({ photo }: { photo: boolean }) {
  return (
    <span
      className={cn(
        "relative block h-[132px] w-[96px] shrink-0 overflow-hidden shadow-chip",
        photo ? "rotate-6 bg-[#ecebe7]" : "bg-white",
      )}
    >
      {RULE_TOPS.map((top) => (
        <span
          key={top}
          className={cn("absolute inset-x-0 h-px", photo ? "bg-[#c9cfda]" : "bg-rule")}
          style={{ top }}
        />
      ))}
      <span className="absolute inset-y-0 left-4 w-px bg-margin" />
      {INK_STROKES.map((stroke) => (
        <span
          key={stroke.top}
          className={cn("absolute left-5 h-[2.2px] rounded-[1px]", photo ? "bg-[#5a6a93] opacity-75" : "bg-ballpoint opacity-90")}
          style={{ top: stroke.top, width: stroke.width }}
        />
      ))}
      {photo ? (
        // The desk lamp's shadow across the photographed page.
        <span className="absolute inset-0 bg-[linear-gradient(-144deg,#2b2a2866_14.6%,#2b2a2800_64.1%)]" />
      ) : (
        <span className="absolute top-3.5 left-1 h-0.5 w-[9px] bg-pen" />
      )}
    </span>
  );
}

/** Before and after: a tilted, shadowed phone photo and the clean, straight page Rubrix reads. */
export function CleanupPreview() {
  return (
    <section aria-labelledby="preview-title" className="@container rounded-[12px] border border-line bg-surface p-5">
      <div className="flex flex-col gap-4 @xl:grid @xl:grid-cols-[minmax(0,280px)_minmax(0,1fr)] @xl:gap-x-8">
        <div className="flex flex-col gap-0.5 @xl:col-span-2">
          <h2 id="preview-title" className="text-base leading-[21px] font-semibold text-ink">
            Clean-up preview
          </h2>
          <p className="text-xs leading-[17px] text-muted">{cleanupPreview.subtitle}</p>
        </div>

        <div className="flex gap-2.5">
          <figure className="m-0 flex min-w-0 flex-1 flex-col gap-2">
            <div aria-hidden="true" className="grid h-[164px] place-items-center overflow-hidden rounded-[8px] bg-[#b9bdc5]">
              <MiniPage photo />
            </div>
            <figcaption className="flex items-center gap-[5px] text-xs leading-4 font-medium text-muted">
              <Smartphone aria-hidden="true" size={12} strokeWidth={2} className="shrink-0" />
              Phone photo
            </figcaption>
          </figure>
          <figure className="m-0 flex min-w-0 flex-1 flex-col gap-2">
            <div aria-hidden="true" className="grid h-[164px] place-items-center overflow-hidden rounded-[8px] bg-canvas">
              <MiniPage photo={false} />
            </div>
            <figcaption className="flex items-center gap-[5px] text-xs leading-4 font-semibold text-ink">
              <Sparkle aria-hidden="true" size={12} strokeWidth={2} className="shrink-0" />
              After clean-up
            </figcaption>
          </figure>
        </div>

        <div className="flex flex-col gap-4">
          <ul className="flex flex-col gap-2 border-t border-line pt-3.5 @xl:border-t-0 @xl:pt-0">
            {cleanupPreview.steps.map((step) => (
              <li key={step} className="flex items-center gap-2 text-[13px] leading-[18px] text-ink-2">
                <Check aria-hidden="true" size={14} strokeWidth={2.2} className="shrink-0 text-ok" />
                {step}
              </li>
            ))}
          </ul>
          <p className="text-xs leading-[18px] text-muted">
            This runs before the handwriting is read, so the reader always gets a clean, straight page.
          </p>
        </div>
      </div>
    </section>
  );
}
