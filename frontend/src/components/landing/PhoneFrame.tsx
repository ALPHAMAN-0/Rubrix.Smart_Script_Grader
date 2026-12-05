import { BatteryFull, Signal, Wifi } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** The student screens are drawn 390px wide; the phone shows them at 304px. */
const SCREEN_SCALE = 304 / 390;

interface PhoneFrameProps {
  /** What the phone shows, for screen readers (the screen itself is hidden from them). */
  label: string;
  children: ReactNode;
  className?: string;
}

/**
 * A navy phone bezel around a student screen, as in "01 Landing Page".
 * Decorative: the screen is inert and hidden from assistive tech, the frame carries a short description.
 */
export function PhoneFrame({ label, children, className }: PhoneFrameProps) {
  return (
    <figure
      aria-label={label}
      className={cn(
        "relative m-0 h-[656px] w-[320px] shrink-0 rounded-[44px] bg-navy p-2 drop-shadow-[0_20px_22px_#15171c29]",
        className,
      )}
    >
      <div aria-hidden="true" inert className="h-full w-full overflow-hidden rounded-[36px] bg-canvas">
        <div className="w-[390px] origin-top-left" style={{ transform: `scale(${SCREEN_SCALE})` }}>
          <div className="flex h-11 items-center justify-between px-6 text-ink">
            <span className="text-[15px] font-semibold">9:41</span>
            <span className="flex items-center gap-1.5">
              <Signal size={16} />
              <Wifi size={16} />
              <BatteryFull size={16} />
            </span>
          </div>
          {children}
        </div>
      </div>
    </figure>
  );
}
