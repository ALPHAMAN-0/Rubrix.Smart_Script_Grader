import { Crop, Layers, Sun } from "lucide-react";
import { phoneTips } from "@/data/upload";

const TIP_ICON = { sun: Sun, crop: Crop, layers: Layers } as const;

const SIZE = 21;
const FINDERS = [
  [0, 0],
  [SIZE - 7, 0],
  [0, SIZE - 7],
] as const;

const inFinder = (x: number, y: number) =>
  FINDERS.some(([fx, fy]) => x >= fx - 1 && x <= fx + 7 && y >= fy - 1 && y <= fy + 7);

/** A fixed, made-up module pattern: the same on the server and in the browser. */
const MODULES = Array.from({ length: SIZE * SIZE }, (_, i) => [i % SIZE, Math.floor(i / SIZE)] as const)
  .filter(([x, y]) => !inFinder(x, y) && (x * 7 + y * 13 + x * y * 3) % 5 < 2)
  .map(([x, y]) => `M${x} ${y}h1v1h-1z`)
  .join("");

/** Looks like a QR code; it is a drawing only and encodes nothing. */
function QrDrawing() {
  return (
    <svg data-qr aria-hidden="true" viewBox={`0 0 ${SIZE} ${SIZE}`} width={72} height={72} className="text-ink" shapeRendering="crispEdges">
      {FINDERS.map(([x, y]) => (
        <g key={`${x}-${y}`} fill="currentColor">
          <path d={`M${x} ${y}h7v7h-7z M${x + 1} ${y + 1}v5h5v-5z`} fillRule="evenodd" />
          <rect x={x + 2} y={y + 2} width={3} height={3} />
        </g>
      ))}
      <path d={MODULES} fill="currentColor" />
    </svg>
  );
}

/** The dark "Use your phone camera" card. */
export function PhoneUploadCard() {
  return (
    <section aria-labelledby="phone-title" className="flex flex-col gap-3.5 self-start rounded-[12px] bg-navy p-6 max-lg:w-full">
      <div className="flex items-center gap-4">
        <span className="grid size-[92px] shrink-0 place-items-center rounded-[8px] bg-white">
          <QrDrawing />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 id="phone-title" className="text-[15px] leading-5 font-semibold whitespace-nowrap text-white">
            Use your phone camera
          </h2>
          <p className="text-[13px] leading-5 text-[#c9cdd6]">
            Scan this code, then photograph each page. Rubrix straightens and cleans every photo.
          </p>
        </div>
      </div>
      <ul className="flex flex-col gap-2 border-t border-white/15 pt-3.5">
        {phoneTips.map((tip) => {
          const Icon = TIP_ICON[tip.icon];
          return (
            <li key={tip.text} className="flex items-center gap-2 text-xs leading-[17px] text-[#e4e7ec]">
              <Icon aria-hidden="true" size={14} strokeWidth={2} className="shrink-0 text-[#c9cdd6]" />
              {tip.text}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
