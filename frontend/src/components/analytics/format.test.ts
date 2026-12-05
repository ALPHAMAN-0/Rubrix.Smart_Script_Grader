import { describe, expect, it } from "vitest";
import { changeSince, durationLabel, rollLabel, signedPoints } from "./format";

describe("analytics wording", () => {
  it("signs a change in points", () => {
    expect(signedPoints(6)).toBe("+6 points");
    expect(signedPoints(1)).toBe("+1 point");
    expect(signedPoints(-3)).toBe("−3 points");
    expect(signedPoints(0)).toBe("0 points");
  });

  it("says which way a student moved, in words", () => {
    expect(changeSince(-3)).toEqual({ direction: "down", words: "3 points down" });
    expect(changeSince(1)).toEqual({ direction: "up", words: "1 point up" });
    expect(changeSince(4)).toEqual({ direction: "up", words: "4 points up" });
    expect(changeSince(-1)).toEqual({ direction: "down", words: "1 point down" });
    expect(changeSince(0)).toEqual({ direction: "flat", words: "No change" });
  });

  it("pads roll numbers to two digits", () => {
    expect(rollLabel(5)).toBe("Roll 05");
    expect(rollLabel(33)).toBe("Roll 33");
  });

  it("writes a duration in minutes and seconds", () => {
    expect(durationLabel(160)).toBe("2 min 40 s");
    expect(durationLabel(120)).toBe("2 min");
    expect(durationLabel(45)).toBe("45 s");
  });
});
