/*
 * "Try your rubric before the exam": marks one typed answer with a rubric, in the
 * browser. It is a word check, not the real marker (that reads handwriting and
 * compares meaning on the server), so it is simple and explainable:
 *
 * - Every rubric point lists words to look for. Case, spaces, sentence marks,
 *   Bangla digits and maths signs (−, ×, ÷, ², ⁻¹) do not matter. A part in
 *   brackets is optional: "নিউটন (N)" is found by "নিউটন".
 * - A point that accepts any of its words (the usual kind) gets full marks when
 *   one word is found. A word of several key words also counts when all its key
 *   words are there, in any order and with endings ("momentum changes at a rate").
 *   Most of its key words, but not all, give half marks.
 * - A point that needs every word (e.g. "F = ma and the unit of force") gets full
 *   marks when all are found and half marks when only some are.
 * - Half marks are rounded down to whole marks when half marks are off.
 * - "Don't take marks off for spelling" lets one letter differ in words of five
 *   or more letters. Students' answer language leaves out the other language's
 *   alternative words; formulas and units count in both.
 */

export type AnswerLanguage = "any" | "bn" | "en";
export type WordLanguage = "bn" | "en" | "neutral";
export type WordMatch = "full" | "near" | "none";
export type PointMatch = "full" | "half" | "none";

export interface TryPoint {
  acceptWords: readonly string[];
  marks: number;
  /** All words are needed for full marks; some of them give half marks. */
  needsAll?: boolean;
}

export interface TryOptions {
  /** "Allow half marks": on unless the rubric turns it off. */
  allowHalf?: boolean;
  /** "Don't take marks off for spelling". */
  forgiveSpelling?: boolean;
  /** "Students may answer in". */
  language?: AnswerLanguage;
  /** "Flag very short answers that get full marks". */
  flagShort?: boolean;
  /** The model answer, to judge what "very short" means. */
  modelAnswer?: string;
}

export interface PointResult {
  marks: number;
  max: number;
  match: PointMatch;
  /** The words that were looked for (after the answer language). */
  words: string[];
  found: string[];
  missing: string[];
  /** The phrase that was nearly there, when that gave half marks. */
  near: string | null;
}

export interface TryResult {
  points: PointResult[];
  total: number;
  max: number;
  reason: string;
  /** A very short answer got full marks, so Rubrix would ask the teacher. */
  flagged: boolean;
}

const BANGLA_DIGITS = "০১২৩৪৫৬৭৮৯";
const SUPERSCRIPTS: Record<string, string> = {
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-",
};
const BANGLA = /[ঀ-৿]/;
const LATIN_WORD = /[a-z]{3,}/i;
/** Short glue words that do not decide whether a phrase is there. */
const STOP_WORDS = new Set(["the", "and", "for", "with", "from", "that", "this", "into", "per", "এবং", "করে"]);
/** Fewest letters a word needs before one wrong letter is forgiven. */
const FORGIVE_FROM = 5;

/** One character of an answer, the way the matcher compares it. */
function normalizeChars(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[০-৯]/g, (d) => String(BANGLA_DIGITS.indexOf(d)))
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]/g, (s) => SUPERSCRIPTS[s])
    .replace(/[−–—‐]/g, "-")
    .replace(/[×✕]/g, "*")
    .replace(/÷/g, "/")
    .replace(/[​-‍⁠^।,;:!?"'“”‘’]/g, "");
}

/** The answer without case, spaces or sentence marks: "F = MA।" → "f=ma". */
export function normalizeAnswer(text: string): string {
  return normalizeChars(text).replace(/\s+/g, "");
}

function tokens(text: string): string[] {
  return normalizeChars(text)
    .split(/\s+/)
    .map((t) => t.replace(/[().]/g, ""))
    .filter(Boolean);
}

const length = (text: string) => Array.from(text).length;

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

export function wordLanguage(word: string): WordLanguage {
  if (BANGLA.test(word)) return "bn";
  return LATIN_WORD.test(word) ? "en" : "neutral";
}

/** Edit distance between two short words. */
function distance(a: string, b: string): number {
  const x = Array.from(a);
  const y = Array.from(b);
  let prev = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) {
    const cur = [i];
    for (let j = 1; j <= y.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[y.length];
}

/** Whether `text` holds `pattern` with at most `k` letters changed, added or left out. */
export function approxIncludes(text: string, pattern: string, k: number): boolean {
  const p = Array.from(pattern);
  if (p.length <= k) return true;
  let prev = Array.from({ length: p.length + 1 }, (_, i) => i);
  for (const ch of Array.from(text)) {
    const cur = [0];
    for (let i = 1; i <= p.length; i++) {
      cur[i] = Math.min(prev[i] + 1, cur[i - 1] + 1, prev[i - 1] + (p[i - 1] === ch ? 0 : 1));
    }
    if (cur[p.length] <= k) return true;
    prev = cur;
  }
  return false;
}

/** The word to look for: the part outside brackets, or the whole word when that is all brackets. */
function coreOf(word: string): string {
  const core = word.replace(/\([^)]*\)/g, " ").trim();
  return core || word.replace(/[()]/g, " ").trim();
}

/** Same word, allowing endings (ভরবেগ / ভরবেগের, change / changes) and, if asked, one wrong letter. */
function sameToken(said: string, wanted: string, forgive: boolean): boolean {
  if (said === wanted) return true;
  const [short, long] = length(said) <= length(wanted) ? [said, wanted] : [wanted, said];
  if (length(short) >= 3 && length(short) / length(long) >= 0.6 && long.startsWith(short)) return true;
  return forgive && length(short) >= FORGIVE_FROM && distance(said, wanted) <= 1;
}

interface PreparedAnswer {
  flat: string;
  tokens: string[];
}

function prepare(answer: string): PreparedAnswer {
  return { flat: normalizeAnswer(answer), tokens: tokens(answer) };
}

function matchPrepared(answer: PreparedAnswer, word: string, forgive: boolean): WordMatch {
  const core = coreOf(word);
  const flatWord = normalizeAnswer(core);
  if (!flatWord) return "none";
  if (answer.flat.includes(flatWord)) return "full";
  if (forgive && length(flatWord) >= FORGIVE_FROM && approxIncludes(answer.flat, flatWord, 1)) return "full";

  const keys = tokens(core).filter((t) => length(t) >= 3 && !STOP_WORDS.has(t));
  if (keys.length < 2) return "none";
  const found = keys.filter((key) => answer.tokens.some((said) => sameToken(said, key, forgive))).length;
  if (found === keys.length) return "full";
  return found * 2 > keys.length ? "near" : "none";
}

/** How well an answer holds one accepted word: all of it, most of a phrase, or none. */
export function matchWord(answer: string, word: string, { forgiveSpelling = false }: Pick<TryOptions, "forgiveSpelling"> = {}): WordMatch {
  return matchPrepared(prepare(answer), word, forgiveSpelling);
}

function half(max: number, allowHalf: boolean): number {
  return allowHalf ? Math.floor(max) / 2 : Math.floor(max / 2);
}

function markPrepared(answer: PreparedAnswer, point: TryPoint, options: TryOptions): PointResult {
  const { allowHalf = true, forgiveSpelling = false, language = "any" } = options;
  const all = point.acceptWords.map((w) => w.trim()).filter(Boolean);
  // A word a point needs is a separate idea, so the answer language never drops it.
  const words = point.needsAll || language === "any" ? all : all.filter((w) => wordLanguage(w) !== (language === "bn" ? "en" : "bn"));
  const matches = words.map((w) => matchPrepared(answer, w, forgiveSpelling));
  const found = words.filter((_, i) => matches[i] === "full");
  const missing = words.filter((_, i) => matches[i] !== "full");
  const base = { max: point.marks, words, found, missing, near: null };

  if (words.length > 0 && (point.needsAll ? missing.length === 0 : found.length > 0)) {
    return { ...base, marks: point.marks, match: "full" };
  }
  if (point.needsAll && found.length > 0) {
    return { ...base, marks: half(point.marks, allowHalf), match: "half" };
  }
  const near = point.needsAll ? -1 : matches.indexOf("near");
  if (near >= 0) {
    return { ...base, marks: half(point.marks, allowHalf), match: "half", near: words[near] };
  }
  return { ...base, marks: 0, match: "none" };
}

/** "A", "A and B", "A, B and C". */
function listOf(items: readonly string[], last = "and"): string {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} ${last} ${items.at(-1)}`;
}

function missedItem(result: PointResult, n: number): string {
  if (result.words.length === 0) return `no words to look for in point ${n}`;
  if (result.near) return `only part of “${result.near}”`;
  if (result.match === "half") return `no ${listOf(result.missing, "or")}`;
  return result.words.length === 1 ? `no ${result.words[0]}` : `none of ${listOf(result.words, "or")}`;
}

/** One line on why marks were lost, built from the points that missed. */
function reasonFor(results: readonly PointResult[]): string {
  const missed = results.map((r, i) => ({ r, n: i + 1 })).filter(({ r }) => r.marks < r.max || r.match !== "full");
  if (missed.length === 0) return "Every point found what it looks for, so no marks are lost.";
  const what = listOf(missed.map(({ r, n }) => missedItem(r, n)));
  const numbers = listOf(missed.map(({ n }) => String(n)));
  const who = missed.length === 1 ? `point ${numbers} loses` : `points ${numbers} lose`;
  return `${what.charAt(0).toUpperCase()}${what.slice(1)}, so ${who} marks.`;
}

const round = (value: number) => Math.round(value * 2) / 2;

/** Marks one answer with a rubric, point by point, with a one-line reason. */
export function tryRubric(answer: string, points: readonly TryPoint[], options: TryOptions = {}): TryResult {
  const max = round(points.reduce((sum, p) => sum + p.marks, 0));
  const blank = answer.trim() === "";
  const prepared = prepare(answer);
  const results = points.map((p) =>
    blank
      ? { marks: 0, max: p.marks, match: "none" as const, words: [], found: [], missing: [], near: null }
      : markPrepared(prepared, p, options),
  );
  const total = round(results.reduce((sum, r) => sum + r.marks, 0));

  let reason: string;
  if (points.length === 0) reason = "Add rubric points to try the rubric.";
  else if (blank) reason = "Type an answer to see how Rubrix would mark it.";
  else reason = reasonFor(results);

  const shortLimit = Math.max(countWords(options.modelAnswer ?? ""), 24);
  const flagged = !!options.flagShort && !blank && max > 0 && total === max && countWords(answer) * 3 < shortLimit;

  return { points: results, total, max, reason, flagged };
}
