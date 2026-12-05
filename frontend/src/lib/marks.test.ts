import { describe, expect, it } from "vitest";
import {
  formatBanglaMark,
  formatHandMark,
  formatMark,
  percent,
  stepMark,
  sumBy,
  toBanglaDigits,
} from "./marks";

describe("toBanglaDigits", () => {
  it("converts every Latin digit to its Bangla numeral", () => {
    expect(toBanglaDigits("0123456789")).toBe("০১২৩৪৫৬৭৮৯");
  });

  it("accepts numbers and keeps other characters as they are", () => {
    expect(toBanglaDigits(22)).toBe("২২");
    expect(toBanglaDigits("Roll 17 · 73%")).toBe("Roll ১৭ · ৭৩%");
  });
});

describe("formatMark", () => {
  it("shows whole marks without a decimal", () => {
    expect(formatMark(3)).toBe("3");
  });

  it("shows half marks with one decimal, as the review screen does", () => {
    expect(formatMark(3.5)).toBe("3.5");
    expect(formatMark(0.5)).toBe("0.5");
  });

  it("rounds floating point noise away", () => {
    expect(formatMark(0.1 + 0.2 + 3.2)).toBe("3.5");
  });
});

describe("formatHandMark", () => {
  it("writes halves the way a teacher's red pen does", () => {
    expect(formatHandMark(3.5)).toBe("3½");
    expect(formatHandMark(0.5)).toBe("½");
    expect(formatHandMark(2)).toBe("2");
  });
});

describe("formatBanglaMark", () => {
  it("uses Bangla numerals and the half sign", () => {
    expect(formatBanglaMark(3.5)).toBe("৩½");
    expect(formatBanglaMark(2.5)).toBe("২½");
    expect(formatBanglaMark(0.5)).toBe("½");
    expect(formatBanglaMark(22)).toBe("২২");
  });
});

describe("stepMark", () => {
  it("adds one step and stops at the maximum", () => {
    expect(stepMark(1, 1, { max: 2 })).toBe(1.5);
    expect(stepMark(2, 1, { max: 2 })).toBe(2);
  });

  it("takes one step off and never goes below zero", () => {
    expect(stepMark(0.5, -1, { max: 2 })).toBe(0);
    expect(stepMark(0, -1, { max: 2 })).toBe(0);
  });

  it("steps by whole marks when half marks are off", () => {
    expect(stepMark(1, 1, { max: 5, allowHalf: false })).toBe(2);
    expect(stepMark(1.5, -1, { max: 5, allowHalf: false })).toBe(0.5);
  });

  it("clamps a value that starts out of range", () => {
    expect(stepMark(9, 1, { max: 5 })).toBe(5);
    expect(stepMark(-3, -1, { max: 5 })).toBe(0);
  });
});

describe("sumBy", () => {
  it("adds a field across a list", () => {
    expect(sumBy([{ m: 2 }, { m: 0.5 }, { m: 1 }], (x) => x.m)).toBe(3.5);
  });

  it("returns zero for an empty list", () => {
    expect(sumBy([], () => 1)).toBe(0);
  });
});

describe("percent", () => {
  it("rounds a share to a whole percent", () => {
    expect(percent(22, 30)).toBe(73);
    expect(percent(229, 252)).toBe(91);
  });

  it("returns zero when there is nothing to divide by", () => {
    expect(percent(5, 0)).toBe(0);
  });
});
