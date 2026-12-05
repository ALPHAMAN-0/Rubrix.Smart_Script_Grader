import type { Tone } from "@/data/landing";

/** Bright fills for tiles, dots and bars. */
export const FILL: Record<Tone, string> = {
  pen: "bg-pen",
  sun: "bg-sun",
  teal: "bg-teal",
  sky: "bg-sky",
  berry: "bg-berry",
  ok: "bg-ok",
};

/** Icon colour on a bright fill: dark on sun yellow, white on the rest. */
export const ON_FILL: Record<Tone, string> = {
  pen: "text-white",
  sun: "text-ink",
  teal: "text-white",
  sky: "text-white",
  berry: "text-white",
  ok: "text-white",
};

/** Small text in a tone: the AA text versions of the bright colours. */
export const TEXT: Record<Tone, string> = {
  pen: "text-pen-text",
  sun: "text-warn-text",
  teal: "text-teal-text",
  sky: "text-sky-text",
  berry: "text-berry-text",
  ok: "text-ok-text",
};

/** Icons and large numbers keep the bright tones. */
export const ICON: Record<Tone, string> = {
  pen: "text-pen",
  sun: "text-sun",
  teal: "text-teal",
  sky: "text-sky",
  berry: "text-berry",
  ok: "text-ok",
};

export const BORDER: Record<Tone, string> = {
  pen: "border-pen",
  sun: "border-sun",
  teal: "border-teal",
  sky: "border-sky",
  berry: "border-berry",
  ok: "border-ok",
};

export const SOFT: Record<Tone, string> = {
  pen: "bg-pen-soft",
  sun: "bg-sun-soft",
  teal: "bg-teal-soft",
  sky: "bg-sky-soft",
  berry: "bg-berry-soft",
  ok: "bg-ok-soft",
};
