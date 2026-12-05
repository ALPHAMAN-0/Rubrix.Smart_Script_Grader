// Wording for the analytics screen: changes always come as words, never colour alone.

function pointsWord(n: number): string {
  return Math.abs(n) === 1 ? "point" : "points";
}

/** "+6 points", "−3 points" (a real minus sign), "0 points". */
export function signedPoints(n: number): string {
  const sign = n > 0 ? "+" : n < 0 ? "−" : "";
  return `${sign}${Math.abs(n)} ${pointsWord(n)}`;
}

export type Direction = "up" | "down" | "flat";

/** "3 points down", "1 point up", "No change". */
export function changeSince(n: number): { direction: Direction; words: string } {
  if (n > 0) return { direction: "up", words: `${n} ${pointsWord(n)} up` };
  if (n < 0) return { direction: "down", words: `${-n} ${pointsWord(n)} down` };
  return { direction: "flat", words: "No change" };
}

/** Roll numbers print with two digits, as on the answer scripts: "Roll 05". */
export function rollLabel(roll: number): string {
  return `Roll ${String(roll).padStart(2, "0")}`;
}

/** "2 min 40 s", "2 min", "45 s". */
export function durationLabel(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return [min && `${min} min`, sec && `${sec} s`].filter(Boolean).join(" ");
}
