// Screen-only data for "04 Upload Scripts". Shared numbers come from ./demo.
import { annualExam, sectionA, uploadBatch, type UploadGroup, type UploadedScript } from "./demo";

export const uploadCrumb = `${annualExam.name} · ${annualExam.subject} · ${sectionA.label}`;

const countGroup = (group: UploadGroup) => uploadBatch.filter((script) => script.group === group).length;

/** Scripts matched to a named student (the unmatched one has no roll). */
export const studentsUploaded = uploadBatch.filter((script) => script.roll !== null).length;
export const readyCount = countGroup("ready");
export const progressCount = countGroup("progress");
export const attentionCount = countGroup("attention");

export const BATCH_PAGE_SIZE = 8;

/** "Roll 01"; the unmatched script has none. */
export function formatRoll(roll: number | null): string {
  return roll === null ? "No roll number found" : `Roll ${String(roll).padStart(2, "0")}`;
}

/** Name or roll: "tasnim", "12", "Roll 03" and "roll 3" all find their student. */
export function matchesQuery(script: UploadedScript, query: string): boolean {
  const q = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (!q) return true;
  const digits = q.replace(/^roll\s*/, "");
  if (/^\d+$/.test(digits)) return script.roll === Number(digits);
  return script.name.toLowerCase().includes(q) || formatRoll(script.roll).toLowerCase().includes(q);
}

/** What the file picker and the dropzone take. */
export const ACCEPTED_EXTENSIONS = [".pdf", ".jpg", ".jpeg", ".png"] as const;
export const MAX_FILE_MB = 40;

export type FileCheck = { ok: true } | { ok: false; reason: string };

export function checkFile(file: Pick<File, "name" | "size">): FileCheck {
  const name = file.name.toLowerCase();
  if (!ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext))) {
    return { ok: false, reason: `${file.name} is not a PDF, JPG or PNG.` };
  }
  if (file.size > MAX_FILE_MB * 1024 * 1024) {
    return { ok: false, reason: `${file.name} is over ${MAX_FILE_MB} MB.` };
  }
  return { ok: true };
}

/** 840 B, 820 KB, 2.4 MB */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const jannatul = uploadBatch.find((script) => script.name === "Jannatul Ferdous")!;

/** The page shown before and after clean-up. */
export const cleanupPreview = {
  subtitle: `${jannatul.name} · ${formatRoll(jannatul.roll)} · page 2`,
  steps: ["Straightened by 5°", "Lamp shadow removed", "Faint ink made darker", `Stack split into ${jannatul.pages} pages`],
} as const;

export const phoneTips = [
  { icon: "sun", text: "Daylight is fine, shadows are removed" },
  { icon: "crop", text: "Tilted pages are straightened" },
  { icon: "layers", text: "Photos are grouped by roll number" },
] as const;
