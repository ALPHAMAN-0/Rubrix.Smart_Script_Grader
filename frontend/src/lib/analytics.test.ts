import { describe, expect, it } from "vitest";
import { averagePercent, belowHalf, countPassed, highest, scoreBands } from "./analytics";

const BANDS = [
  { label: "0–9", min: 0, max: 9 },
  { label: "10–14", min: 10, max: 14 },
  { label: "15–19", min: 15, max: 19 },
];

describe("scoreBands", () => {
  it("counts how many scores fall in each band", () => {
    expect(scoreBands([3, 9, 10, 14, 15, 19, 19], BANDS).map((b) => b.count)).toEqual([2, 2, 3]);
  });

  it("keeps empty bands so the chart shows every column", () => {
    expect(scoreBands([], BANDS)).toEqual([
      { label: "0–9", min: 0, max: 9, count: 0 },
      { label: "10–14", min: 10, max: 14, count: 0 },
      { label: "15–19", min: 15, max: 19, count: 0 },
    ]);
  });

  it("counts half marks in the band they fall in", () => {
    expect(scoreBands([9.5, 14.5], BANDS).map((b) => b.count)).toEqual([1, 1, 0]);
  });
});

describe("averagePercent", () => {
  it("gives the class average as a share of the full marks", () => {
    expect(averagePercent([15, 30, 0, 15], 30)).toBe(50);
  });

  it("is zero for an empty class", () => {
    expect(averagePercent([], 30)).toBe(0);
  });
});

describe("countPassed", () => {
  it("counts scores at or above the pass mark", () => {
    expect(countPassed([8, 10, 10.5, 30], 10)).toBe(3);
  });
});

describe("belowHalf", () => {
  it("lists the scores under half of the full marks, lowest first", () => {
    expect(belowHalf([20, 14, 8, 15, 11], 30)).toEqual([8, 11, 14]);
  });
});

describe("highest", () => {
  it("finds the top score", () => {
    expect(highest([12, 27, 22])).toBe(27);
  });

  it("is zero for an empty class", () => {
    expect(highest([])).toBe(0);
  });
});
