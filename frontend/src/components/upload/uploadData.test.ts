import { describe, expect, it } from "vitest";
import { uploadBatch } from "@/data/demo";
import { checkFile, formatFileSize, formatRoll, matchesQuery } from "@/data/upload";

describe("upload helpers", () => {
  it("prints file sizes in B, KB and MB", () => {
    expect(formatFileSize(840)).toBe("840 B");
    expect(formatFileSize(840_000)).toBe("820 KB");
    expect(formatFileSize(2_516_582)).toBe("2.4 MB");
  });

  it("checks type and size, ignoring the case of the extension", () => {
    expect(checkFile({ name: "SCAN.PDF", size: 10 })).toEqual({ ok: true });
    expect(checkFile({ name: "photo.heic", size: 10 })).toEqual({ ok: false, reason: "photo.heic is not a PDF, JPG or PNG." });
    expect(checkFile({ name: "big.png", size: 40 * 1024 * 1024 + 1 })).toEqual({ ok: false, reason: "big.png is over 40 MB." });
  });

  it("pads rolls to two digits", () => {
    expect(formatRoll(3)).toBe("Roll 03");
    expect(formatRoll(12)).toBe("Roll 12");
    expect(formatRoll(null)).toBe("No roll number found");
  });

  it("matches everything for an empty search, and the unmatched script by its words", () => {
    expect(uploadBatch.filter((s) => matchesQuery(s, "   "))).toHaveLength(uploadBatch.length);
    expect(uploadBatch.filter((s) => matchesQuery(s, "no roll")).map((s) => s.name)).toEqual(["Unmatched script"]);
    expect(uploadBatch.filter((s) => matchesQuery(s, "roll 3")).map((s) => s.name)).toEqual(["Jannatul Ferdous"]);
  });
});
