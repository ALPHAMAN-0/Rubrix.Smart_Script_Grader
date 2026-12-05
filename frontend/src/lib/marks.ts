const BANGLA_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Turns 0-9 into Bangla numerals and leaves every other character alone. */
export function toBanglaDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => BANGLA_DIGITS[Number(d)]);
}

/** Marks are whole or half. Rounding to halves removes floating point noise. */
function toHalves(value: number): number {
  return Math.round(value * 2) / 2;
}

/** A mark as the teacher screens print it: 3, 3.5, 0.5. */
export function formatMark(value: number): string {
  const v = toHalves(value);
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

/** A mark as a red pen writes it in the margin: 3½, ½, 2. */
export function formatHandMark(value: number): string {
  const v = toHalves(value);
  const whole = Math.floor(v);
  if (v === whole) return String(whole);
  return whole === 0 ? "½" : `${whole}½`;
}

/** A mark for the Bangla student screens: ৩½, ২২. */
export function formatBanglaMark(value: number): string {
  return toBanglaDigits(formatHandMark(value));
}

export interface StepOptions {
  max: number;
  /** Half marks are on unless the rubric turns them off. */
  allowHalf?: boolean;
}

/** One step up (+1) or down (-1), kept between 0 and the point's maximum. */
export function stepMark(value: number, direction: 1 | -1, { max, allowHalf = true }: StepOptions): number {
  const step = allowHalf ? 0.5 : 1;
  const next = toHalves(value + direction * step);
  return Math.min(max, Math.max(0, next));
}

export function sumBy<T>(items: readonly T[], pick: (item: T) => number): number {
  return toHalves(items.reduce((total, item) => total + pick(item), 0));
}

/** A share rounded to a whole percent; 0 when the total is 0. */
export function percent(part: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((part / total) * 100);
}
