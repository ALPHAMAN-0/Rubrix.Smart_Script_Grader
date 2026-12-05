import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { clearDemoData, readStore, useStore, writeStore } from "./store";
import { STORE_KEYS } from "./store-keys";

afterEach(() => localStorage.clear());

describe("readStore / writeStore", () => {
  it("returns the fallback when nothing is saved", () => {
    expect(readStore("rubrix:test", { n: 1 })).toEqual({ n: 1 });
  });

  it("round-trips a saved value", () => {
    writeStore("rubrix:test", { n: 2 });
    expect(readStore("rubrix:test", { n: 1 })).toEqual({ n: 2 });
  });

  it("falls back when the saved value is not valid JSON", () => {
    localStorage.setItem("rubrix:test", "{oops");
    expect(readStore("rubrix:test", "fallback")).toBe("fallback");
  });

  it("tells listeners in the same tab that a value changed", () => {
    const listener = vi.fn();
    window.addEventListener("rubrix-store", listener);
    writeStore("rubrix:test", 3);
    expect(listener).toHaveBeenCalledOnce();
    window.removeEventListener("rubrix-store", listener);
  });
});

describe("useStore", () => {
  it("starts from the initial value and saves updates", () => {
    const { result } = renderHook(() => useStore("rubrix:count", 0));
    expect(result.current[0]).toBe(0);
    act(() => result.current[1](5));
    expect(result.current[0]).toBe(5);
    expect(readStore("rubrix:count", 0)).toBe(5);
  });

  it("accepts an updater function", () => {
    const { result } = renderHook(() => useStore("rubrix:list", [1]));
    act(() => result.current[1]((prev) => [...prev, 2]));
    expect(result.current[0]).toEqual([1, 2]);
  });

  it("keeps two components on the same key in step", () => {
    const a = renderHook(() => useStore("rubrix:shared", "x"));
    const b = renderHook(() => useStore("rubrix:shared", "x"));
    act(() => a.result.current[1]("y"));
    expect(b.result.current[0]).toBe("y");
  });

  it("picks up changes made in another tab", () => {
    const { result } = renderHook(() => useStore("rubrix:tab", 0));
    act(() => {
      localStorage.setItem("rubrix:tab", "7");
      window.dispatchEvent(new StorageEvent("storage", { key: "rubrix:tab" }));
    });
    expect(result.current[0]).toBe(7);
  });

  it("resets to the initial value", () => {
    const { result } = renderHook(() => useStore("rubrix:reset", 1));
    act(() => result.current[1](9));
    act(() => result.current[2]());
    expect(result.current[0]).toBe(1);
    expect(localStorage.getItem("rubrix:reset")).toBeNull();
  });

  it("returns the same object between renders while nothing changes", () => {
    const { result, rerender } = renderHook(() => useStore("rubrix:stable", { a: 1 }));
    act(() => result.current[1]({ a: 2 }));
    const first = result.current[0];
    rerender();
    expect(result.current[0]).toBe(first);
  });
});

describe("clearDemoData", () => {
  it("removes every Rubrix demo key and nothing else", () => {
    writeStore(STORE_KEYS.review, { approved: [3] });
    writeStore(STORE_KEYS.settings, { palette: "classic" });
    localStorage.setItem("other-app", "keep");
    clearDemoData();
    expect(localStorage.getItem(STORE_KEYS.review)).toBeNull();
    expect(localStorage.getItem(STORE_KEYS.settings)).toBeNull();
    expect(localStorage.getItem("other-app")).toBe("keep");
  });
});
