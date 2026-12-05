import { describe, expect, it } from "vitest";
import { formatDayDate, greetingFor } from "./dates";

describe("formatDayDate", () => {
  it("writes the weekday and the date the way the dashboard header does", () => {
    // 4 December 2026 is a Friday.
    expect(formatDayDate(new Date(2026, 11, 4))).toBe("Friday, 4 December");
  });
});

describe("greetingFor", () => {
  it("says good morning before noon", () => {
    expect(greetingFor(new Date(2026, 11, 4, 9))).toBe("Good morning");
  });

  it("says good afternoon from noon until five", () => {
    expect(greetingFor(new Date(2026, 11, 4, 12))).toBe("Good afternoon");
    expect(greetingFor(new Date(2026, 11, 4, 16, 59))).toBe("Good afternoon");
  });

  it("says good evening from five", () => {
    expect(greetingFor(new Date(2026, 11, 4, 17))).toBe("Good evening");
  });
});
