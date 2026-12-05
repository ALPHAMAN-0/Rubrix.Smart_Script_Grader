import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, PALETTE_SCRIPT, useSettings } from "./settings";

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.palette;
});

describe("useSettings", () => {
  it("starts in English with the colorful palette", () => {
    const { result } = renderHook(() => useSettings());
    expect(result.current.settings).toEqual(DEFAULT_SETTINGS);
    expect(DEFAULT_SETTINGS).toEqual({ language: "en", palette: "colorful" });
  });

  it("switches the palette on the page and remembers it", () => {
    const { result } = renderHook(() => useSettings());
    act(() => result.current.update({ palette: "classic" }));
    expect(document.documentElement.dataset.palette).toBe("classic");
    expect(JSON.parse(localStorage.getItem("rubrix:settings")!)).toMatchObject({ palette: "classic" });
  });

  it("changes the language without touching the palette", () => {
    const { result } = renderHook(() => useSettings());
    act(() => result.current.update({ language: "bn" }));
    expect(result.current.settings).toEqual({ language: "bn", palette: "colorful" });
  });
});

describe("PALETTE_SCRIPT", () => {
  it("applies a saved palette before the page paints", () => {
    localStorage.setItem("rubrix:settings", JSON.stringify({ palette: "classic" }));
    new Function(PALETTE_SCRIPT)();
    expect(document.documentElement.dataset.palette).toBe("classic");
  });

  it("ignores a broken saved value", () => {
    localStorage.setItem("rubrix:settings", "{broken");
    expect(() => new Function(PALETTE_SCRIPT)()).not.toThrow();
    expect(document.documentElement.dataset.palette).toBeUndefined();
  });
});
