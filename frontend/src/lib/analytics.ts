import { percent } from "./marks";

export interface BandRange {
  label: string;
  min: number;
  max: number;
}

export interface Band extends BandRange {
  count: number;
}

/** How many scores fall in each band. A half mark (9.5) belongs to the band it is under. */
export function scoreBands(scores: readonly number[], ranges: readonly BandRange[]): Band[] {
  return ranges.map((range) => ({
    ...range,
    count: scores.filter((s) => Math.floor(s) >= range.min && Math.floor(s) <= range.max).length,
  }));
}

export function averagePercent(scores: readonly number[], fullMarks: number): number {
  if (scores.length === 0) return 0;
  const total = scores.reduce((sum, s) => sum + s, 0);
  return percent(total, scores.length * fullMarks);
}

export function countPassed(scores: readonly number[], passMark: number): number {
  return scores.filter((s) => s >= passMark).length;
}

/** Scores under half of the full marks, lowest first: the students who need support. */
export function belowHalf(scores: readonly number[], fullMarks: number): number[] {
  return scores.filter((s) => s < fullMarks / 2).sort((a, b) => a - b);
}

export function highest(scores: readonly number[]): number {
  return scores.length ? Math.max(...scores) : 0;
}
