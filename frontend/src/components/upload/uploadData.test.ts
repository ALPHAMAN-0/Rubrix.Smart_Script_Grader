import { describe, expect, it } from "vitest";
import { nusrat, supportStudents, topScorer, uploadBatch } from "@/data/demo";
import { roster as sectionBRoster } from "@/data/students";
import {
  CLEANING_MS,
  EMPTY_UPLOADS,
  READING_MS,
  batchSummary,
  buildBatch,
  checkFile,
  formatClock,
  formatFileSize,
  formatRoll,
  matchesQuery,
  missingStudents,
  nextStageIn,
  normalizeUploads,
  sectionARoster,
  studentsWithoutScript,
  type UploadsState,
} from "@/data/upload";

const NOW = new Date(2026, 11, 4, 14, 41).getTime();
const state = (patch: Partial<UploadsState>): UploadsState => ({ ...EMPTY_UPLOADS, ...patch });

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

  it("tells the time the way the teacher reads a clock", () => {
    expect(formatClock(new Date(2026, 11, 4, 14, 41))).toBe("2:41 pm");
    expect(formatClock(new Date(2026, 11, 4, 0, 5))).toBe("12:05 am");
    expect(formatClock(new Date(2026, 11, 4, 12, 0))).toBe("12:00 pm");
    expect(formatClock(new Date(2026, 11, 4, 9, 30))).toBe("9:30 am");
  });
});

describe("Section A roster", () => {
  it("has 40 students with the rolls 1 to 40", () => {
    expect(sectionARoster).toHaveLength(40);
    expect(sectionARoster.map((s) => s.roll)).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
  });

  it("adds the 22 students who have no script yet, rolls 19 to 40", () => {
    expect(missingStudents).toHaveLength(22);
    expect(missingStudents.map((s) => s.roll)).toEqual(Array.from({ length: 22 }, (_, i) => i + 19));
    expect(missingStudents[0]).toEqual({ name: "Sumaiya Binte Alam", roll: 19 });
  });

  it("never reuses a name, or even a first name, from Section A's uploads or from Section B", () => {
    const others = [...uploadBatch.map((s) => s.name), ...supportStudents.map((s) => s.name), nusrat.name, topScorer.name, ...sectionBRoster.map((s) => s.name)];
    const firstNames = new Set(others.map((name) => name.split(" ")[0]));
    for (const student of missingStudents) {
      expect(others).not.toContain(student.name);
      expect(firstNames.has(student.name.split(" ")[0])).toBe(false);
    }
    expect(new Set(sectionARoster.map((s) => s.name)).size).toBe(40);
  });
});

describe("normalizeUploads", () => {
  it("falls back to an empty batch for anything that is not saved upload state", () => {
    expect(normalizeUploads(null)).toEqual(EMPTY_UPLOADS);
    expect(normalizeUploads("nonsense")).toEqual(EMPTY_UPLOADS);
    expect(normalizeUploads([1, 2])).toEqual(EMPTY_UPLOADS);
  });

  it("keeps the parts that are well formed", () => {
    const saved = normalizeUploads({ requested: { 9: "2026-12-04T08:41:00.000Z" }, marked: "x", added: [{ id: "a" }, { id: "f-1", fileName: "a.pdf", size: 3, addedAt: 5 }] });
    expect(saved.requested).toEqual({ 9: "2026-12-04T08:41:00.000Z" });
    expect(saved.matched).toEqual({});
    expect(saved.marked).toEqual([]);
    expect(saved.added).toEqual([{ id: "f-1", fileName: "a.pdf", size: 3, addedAt: 5 }]);
  });
});

describe("buildBatch", () => {
  it("starts as the 19 scripts in the design: 15 ready, 2 in progress, 2 that need the teacher", () => {
    const rows = buildBatch(EMPTY_UPLOADS, NOW);
    expect(rows.map((r) => r.name)).toEqual(uploadBatch.map((s) => s.name));
    expect(batchSummary(rows)).toEqual({ ready: 15, progress: 2, attention: 2, marked: 0, students: 18, scripts: 19 });
    const arnob = rows.find((r) => r.roll === 9)!;
    expect(arnob).toMatchObject({ id: "roll-9", status: "Needs a clearer photo", needsPhoto: true, requestedAt: null, canMatch: false });
    const unmatched = rows.find((r) => r.roll === null)!;
    expect(unmatched).toMatchObject({ id: "unmatched", kind: "unmatched", status: "Roll number not found", canMatch: true });
  });

  it("turns a matched script into that student, ready to mark", () => {
    const rows = buildBatch(state({ matched: { unmatched: 19 } }), NOW);
    const row = rows.find((r) => r.id === "unmatched")!;
    expect(row).toMatchObject({ name: "Sumaiya Binte Alam", roll: 19, status: "Ready to mark", group: "ready", matchedByYou: true, canMatch: false });
    expect(batchSummary(rows)).toMatchObject({ ready: 16, attention: 1, students: 19, scripts: 19 });
  });

  it("shows a requested photo with the time it was asked for", () => {
    const at = new Date(NOW).toISOString();
    const arnob = buildBatch(state({ requested: { 9: at } }), NOW).find((r) => r.roll === 9)!;
    expect(arnob).toMatchObject({ status: "Photo requested", requestedAt: at, group: "attention" });
  });

  it("moves an added file from cleaning to reading to ready to mark", () => {
    const added = state({ added: [{ id: "file-1", fileName: "roll-20.pdf", size: 1000, addedAt: NOW }] });
    const at = (ms: number) => buildBatch(added, NOW + ms)[0];
    expect(at(0)).toMatchObject({ id: "file-1", kind: "added", name: "New script · roll-20.pdf", roll: null, status: "Cleaning", group: "progress", canMatch: true });
    expect(at(CLEANING_MS)).toMatchObject({ status: "Reading handwriting", group: "progress" });
    expect(at(CLEANING_MS + READING_MS)).toMatchObject({ status: "Ready to mark", group: "ready" });
    expect(at(0).pages).toBe(4);
    expect(batchSummary(buildBatch(added, NOW))).toMatchObject({ progress: 3, scripts: 20, students: 18 });
  });

  it("counts a photo as one page and a PDF as a whole script", () => {
    const rows = buildBatch(state({ added: [{ id: "file-2", fileName: "page.JPG", size: 10, addedAt: NOW }] }), NOW);
    expect(rows[0].pages).toBe(1);
  });

  it("names an added file once it is matched", () => {
    const rows = buildBatch(
      state({ added: [{ id: "file-1", fileName: "roll-20.pdf", size: 1000, addedAt: NOW }], matched: { "file-1": 20 } }),
      NOW + CLEANING_MS + READING_MS,
    );
    expect(rows[0]).toMatchObject({ name: "Ishrat Nawar", roll: 20, matchedByYou: true, canMatch: false, status: "Ready to mark" });
    expect(batchSummary(rows).students).toBe(19);
  });

  it("marks the scripts Rubrix has marked", () => {
    const rows = buildBatch(state({ marked: ["roll-1", "roll-2"] }), NOW);
    expect(rows[0]).toMatchObject({ status: "Marked", group: "marked" });
    expect(batchSummary(rows)).toMatchObject({ ready: 13, marked: 2 });
  });
});

describe("nextStageIn", () => {
  it("says when the next added file changes stage, and null when none will", () => {
    expect(nextStageIn(EMPTY_UPLOADS, NOW)).toBeNull();
    const added = state({ added: [{ id: "file-1", fileName: "a.pdf", size: 1, addedAt: NOW }] });
    expect(nextStageIn(added, NOW)).toBe(CLEANING_MS);
    expect(nextStageIn(added, NOW + CLEANING_MS + 100)).toBe(READING_MS - 100);
    expect(nextStageIn(added, NOW + CLEANING_MS + READING_MS)).toBeNull();
  });
});

describe("studentsWithoutScript", () => {
  it("lists the 22 students with no script, then 21 once one is matched", () => {
    expect(studentsWithoutScript(buildBatch(EMPTY_UPLOADS, NOW))).toEqual(missingStudents);
    const after = studentsWithoutScript(buildBatch(state({ matched: { unmatched: 19 } }), NOW));
    expect(after).toHaveLength(21);
    expect(after.map((s) => s.roll)).not.toContain(19);
  });
});
