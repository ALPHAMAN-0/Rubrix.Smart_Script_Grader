import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { CLEANING_MS, MARK_STEP_MS, READING_MS } from "@/data/upload";
import { STORE_KEYS } from "@/lib/store-keys";
import { UploadScreen } from "./UploadScreen";

/*
 * Round 2: every control on the upload screen does real work in the browser.
 * The simulations run on timers, so these tests use fake timers and fireEvent.
 */

const nav = vi.hoisted(() => ({ search: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/teacher/upload/",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(nav.search),
}));

// jsdom has <dialog> but not its modal methods: stand in for what the browser does.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    if (!this.hasAttribute("open")) return;
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  });
});

let scrollIntoView: ReturnType<typeof vi.fn>;

beforeEach(() => {
  localStorage.clear();
  nav.search = "";
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 4, 14, 41));
  scrollIntoView = vi.fn();
  Element.prototype.scrollIntoView = scrollIntoView as unknown as Element["scrollIntoView"];
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const saved = () => JSON.parse(localStorage.getItem(STORE_KEYS.uploads) ?? "null");

function rowOf(name: string | RegExp) {
  const table = screen.getByRole("table", { name: "This batch" });
  const rows = within(table)
    .getAllByRole("row")
    .filter((row) => within(row).queryAllByRole("columnheader").length === 0);
  const row = rows.find((r) => within(r).queryByText(name));
  if (!row) throw new Error(`No row for ${name}`);
  return row;
}

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
/** The marking run schedules one script at a time, so step through it. */
const markSteps = (n: number) => {
  for (let i = 0; i < n; i++) advance(MARK_STEP_MS);
};

const pdf = (name: string) => new File(["%PDF"], name, { type: "application/pdf" });

describe("Upload: ask for a clearer photo", () => {
  it("marks the request on Arnob's row with the time, saves it, and can undo it", () => {
    render(<UploadScreen />);
    const arnob = rowOf("Arnob Das");
    expect(arnob).toHaveTextContent("Needs a clearer photo");

    fireEvent.click(within(arnob).getByRole("button", { name: "Ask for a clearer photo from Arnob Das" }));
    expect(rowOf("Arnob Das")).toHaveTextContent("Photo requested");
    expect(rowOf("Arnob Das")).toHaveTextContent("Asked at 2:41 pm");
    expect(saved().requested).toHaveProperty("9");

    fireEvent.click(within(rowOf("Arnob Das")).getByRole("button", { name: "Undo photo request for Arnob Das" }));
    expect(rowOf("Arnob Das")).toHaveTextContent("Needs a clearer photo");
    expect(saved().requested).toEqual({});
  });

  it("remembers a request made earlier", () => {
    localStorage.setItem(
      STORE_KEYS.uploads,
      JSON.stringify({ requested: { 9: new Date(2026, 11, 4, 9, 5).toISOString() }, matched: {}, added: [], marked: [] }),
    );
    render(<UploadScreen />);
    expect(rowOf("Arnob Das")).toHaveTextContent("Asked at 9:05 am");
  });
});

describe("Upload: match the unmatched script", () => {
  it("lists the 22 students with no script and turns the row into the one chosen", () => {
    render(<UploadScreen />);
    fireEvent.click(within(rowOf("Unmatched script")).getByRole("button", { name: "Match student for Unmatched script" }));

    const dialog = screen.getByRole("dialog", { name: "Match this script to a student" });
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled();
    expect(within(dialog).getByText("22 students in Class 9, Section A have no script yet")).toBeInTheDocument();
    expect(within(dialog).getAllByRole("radio")).toHaveLength(22);
    const confirm = within(dialog).getByRole("button", { name: "Match student" });
    expect(confirm).toBeDisabled();

    fireEvent.change(within(dialog).getByRole("searchbox", { name: "Find a student or roll" }), { target: { value: "sumaiya" } });
    expect(within(dialog).getAllByRole("radio")).toHaveLength(1);
    fireEvent.click(within(dialog).getByRole("radio", { name: "Sumaiya Binte Alam, Roll 19" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Match to Sumaiya Binte Alam" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const row = rowOf("Sumaiya Binte Alam");
    expect(row).toHaveTextContent("Roll 19 · matched by you");
    expect(row).toHaveTextContent("Ready to mark");
    expect(screen.queryByText("Unmatched script")).not.toBeInTheDocument();
    expect(screen.getByText("19 of 40 students uploaded")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mark the 16 ready scripts" })).toBeInTheDocument();
    expect(screen.getByText("16 ready")).toBeInTheDocument();
    expect(screen.getByText("1 need you")).toBeInTheDocument();
    expect(saved().matched).toEqual({ unmatched: 19 });
  });

  it("finds a student by roll and shows when nobody matches", () => {
    render(<UploadScreen />);
    fireEvent.click(within(rowOf("Unmatched script")).getByRole("button", { name: "Match student for Unmatched script" }));
    const dialog = screen.getByRole("dialog", { name: "Match this script to a student" });
    const search = within(dialog).getByRole("searchbox", { name: "Find a student or roll" });
    fireEvent.change(search, { target: { value: "27" } });
    expect(within(dialog).getAllByRole("radio")).toHaveLength(1);
    expect(within(dialog).getByRole("radio", { name: /Roll 27/ })).toBeInTheDocument();
    fireEvent.change(search, { target: { value: "zzz" } });
    expect(within(dialog).queryAllByRole("radio")).toHaveLength(0);
    expect(within(dialog).getByText("No student without a script matches “zzz”.")).toBeInTheDocument();
  });

  it("changes nothing when the teacher cancels", () => {
    render(<UploadScreen />);
    fireEvent.click(within(rowOf("Unmatched script")).getByRole("button", { name: "Match student for Unmatched script" }));
    const dialog = screen.getByRole("dialog", { name: "Match this script to a student" });
    fireEvent.click(within(dialog).getByRole("radio", { name: "Ishrat Nawar, Roll 20" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(rowOf("Unmatched script")).toHaveTextContent("Roll number not found");
    expect(screen.getByText("18 of 40 students uploaded")).toBeInTheDocument();
  });

  it("closes from its close button too", () => {
    render(<UploadScreen />);
    fireEvent.click(within(rowOf("Unmatched script")).getByRole("button", { name: "Match student for Unmatched script" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("Upload: add queued files to the batch", () => {
  it("cleans, reads and readies each file, then lets the teacher match it", () => {
    render(<UploadScreen />);
    fireEvent.change(screen.getByLabelText("Choose files"), { target: { files: [pdf("roll-20.pdf")] } });
    fireEvent.click(screen.getByRole("button", { name: "Add to batch" }));

    expect(screen.queryByRole("list", { name: "Chosen files" })).not.toBeInTheDocument();
    expect(screen.getByText("Added 1 file to this batch.")).toBeInTheDocument();
    expect(rowOf("New script · roll-20.pdf")).toHaveTextContent("Cleaning");
    expect(rowOf("New script · roll-20.pdf")).toHaveTextContent("No roll number yet");
    expect(screen.getByText("Showing 8 of 20 scripts")).toBeInTheDocument();
    expect(screen.getByText("3 in progress")).toBeInTheDocument();

    advance(CLEANING_MS);
    expect(rowOf("New script · roll-20.pdf")).toHaveTextContent("Reading handwriting");
    advance(READING_MS);
    expect(rowOf("New script · roll-20.pdf")).toHaveTextContent("Ready to mark");
    expect(screen.getByRole("button", { name: "Mark the 16 ready scripts" })).toBeInTheDocument();
    expect(saved().added).toHaveLength(1);

    fireEvent.click(within(rowOf("New script · roll-20.pdf")).getByRole("button", { name: "Match student for New script · roll-20.pdf" }));
    const dialog = screen.getByRole("dialog", { name: "Match this script to a student" });
    fireEvent.click(within(dialog).getByRole("radio", { name: "Ishrat Nawar, Roll 20" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Match to Ishrat Nawar" }));
    expect(rowOf("Ishrat Nawar")).toHaveTextContent("Roll 20 · matched by you");
    expect(screen.getByText("19 of 40 students uploaded")).toBeInTheDocument();
  });

  it("says files in the plural when several are added", () => {
    render(<UploadScreen />);
    fireEvent.change(screen.getByLabelText("Choose files"), { target: { files: [pdf("a.pdf"), pdf("b.pdf")] } });
    fireEvent.click(screen.getByRole("button", { name: "Add to batch" }));
    expect(screen.getByText("Added 2 files to this batch.")).toBeInTheDocument();
    expect(screen.getByText("Showing 8 of 21 scripts")).toBeInTheDocument();
  });

  it("picks up where it left off after a reload", () => {
    localStorage.setItem(
      STORE_KEYS.uploads,
      JSON.stringify({ requested: {}, matched: {}, added: [{ id: "file-9", fileName: "late.pdf", size: 10, addedAt: Date.now() - CLEANING_MS - 10 }], marked: [] }),
    );
    render(<UploadScreen />);
    expect(rowOf("New script · late.pdf")).toHaveTextContent("Reading handwriting");
    advance(READING_MS);
    expect(rowOf("New script · late.pdf")).toHaveTextContent("Ready to mark");
  });
});

describe("Upload: mark the ready scripts", () => {
  it("counts the scripts up as Rubrix marks them, then opens review", () => {
    render(<UploadScreen />);
    fireEvent.click(screen.getByRole("button", { name: "Mark the 15 ready scripts" }));

    const panel = screen.getByRole("region", { name: "Marking 15 scripts against your rubric" });
    const bar = within(panel).getByRole("progressbar", { name: "Scripts marked" });
    expect(bar).toHaveAttribute("aria-valuenow", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "15");
    expect(within(panel).getByText("0 of 15 marked")).toBeInTheDocument();
    expect(within(panel).getByText("Now marking Afsana Mimi · Roll 01")).toBeInTheDocument();
    expect(within(panel).getByRole("button", { name: "Cancel" })).toHaveFocus();
    expect(screen.queryByRole("button", { name: /Mark the/ })).not.toBeInTheDocument();

    markSteps(3);
    expect(within(panel).getByText("3 of 15 marked")).toBeInTheDocument();
    expect(bar).toHaveAttribute("aria-valuenow", "3");
    expect(rowOf("Afsana Mimi")).toHaveTextContent("Marked");
    expect(saved().marked).toEqual(["roll-1", "roll-2", "roll-3"]);

    markSteps(12);
    const done = screen.getByRole("region", { name: "15 scripts marked" });
    const open = within(done).getByRole("link", { name: "Open review" });
    expect(open).toHaveAttribute("href", "/teacher/review/");
    expect(open).toHaveFocus();
    expect(screen.getByText("15 marked")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Open review" })).toHaveLength(2);

    fireEvent.click(within(done).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("region", { name: "15 scripts marked" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open review" })).toHaveAttribute("href", "/teacher/review/");
  });

  it("stops when cancelled and keeps the scripts already marked", () => {
    render(<UploadScreen />);
    fireEvent.click(screen.getByRole("button", { name: "Mark the 15 ready scripts" }));
    markSteps(2);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    markSteps(5);

    const stopped = screen.getByRole("region", { name: "Marking stopped" });
    expect(within(stopped).getByText("2 of 15 scripts were marked before you stopped. The rest are still ready to mark.")).toBeInTheDocument();
    expect(within(stopped).getByRole("link", { name: "Open review" })).toHaveAttribute("href", "/teacher/review/");
    expect(screen.getByRole("button", { name: "Mark the 13 ready scripts" })).toBeInTheDocument();
    expect(saved().marked).toHaveLength(2);
  });

  it("says so when stopped before any script was marked", () => {
    render(<UploadScreen />);
    fireEvent.click(screen.getByRole("button", { name: "Mark the 15 ready scripts" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    const stopped = screen.getByRole("region", { name: "Marking stopped" });
    expect(within(stopped).getByText("You stopped before any script was marked. They are all still ready to mark.")).toBeInTheDocument();
    expect(within(stopped).queryByRole("link", { name: "Open review" })).not.toBeInTheDocument();
    expect(within(stopped).getByRole("button", { name: "Close" })).toHaveFocus();
  });

  it("finishes at once when the teacher prefers reduced motion", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn((query: string) => ({ matches: query.includes("reduce"), media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    );
    render(<UploadScreen />);
    fireEvent.click(screen.getByRole("button", { name: "Mark the 15 ready scripts" }));
    expect(screen.getByRole("region", { name: "15 scripts marked" })).toBeInTheDocument();
    expect(saved().marked).toHaveLength(15);
  });

  it("says one script in the singular", () => {
    const marked = Array.from({ length: 18 }, (_, i) => `roll-${i + 1}`).filter((id) => id !== "roll-3");
    localStorage.setItem(STORE_KEYS.uploads, JSON.stringify({ requested: {}, matched: {}, added: [], marked }));
    render(<UploadScreen />);
    fireEvent.click(screen.getByRole("button", { name: "Mark the 1 ready script" }));
    expect(screen.getByRole("region", { name: "Marking 1 script against your rubric" })).toBeInTheDocument();
    markSteps(1);
    expect(screen.getByRole("region", { name: "1 script marked" })).toBeInTheDocument();
  });
});

describe("Upload: links from the dashboard", () => {
  it("highlights and scrolls to the row for ?roll=9", () => {
    nav.search = "roll=9";
    render(<UploadScreen />);
    expect(rowOf("Arnob Das")).toHaveAttribute("data-highlighted", "true");
    expect(scrollIntoView).toHaveBeenCalled();
    expect(rowOf("Afsana Mimi")).not.toHaveAttribute("data-highlighted");
  });

  it("turns to the page that holds the row", () => {
    nav.search = "roll=18";
    render(<UploadScreen />);
    const pages = screen.getByRole("navigation", { name: "Batch pages" });
    expect(within(pages).getByRole("button", { name: "Page 3" })).toHaveAttribute("aria-current", "page");
    expect(rowOf("Fahim Uddin")).toHaveAttribute("data-highlighted", "true");
  });

  it("opens the match dialog for ?unmatched=1", () => {
    nav.search = "unmatched=1";
    render(<UploadScreen />);
    expect(screen.getByRole("dialog", { name: "Match this script to a student" })).toBeInTheDocument();
  });

  it("highlights the matched row instead once the script has a student", () => {
    nav.search = "unmatched=1";
    localStorage.setItem(STORE_KEYS.uploads, JSON.stringify({ requested: {}, matched: { unmatched: 19 }, added: [], marked: [] }));
    render(<UploadScreen />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(rowOf("Sumaiya Binte Alam")).toHaveAttribute("data-highlighted", "true");
  });

  it("ignores a roll that is not in the batch", () => {
    nav.search = "roll=33";
    render(<UploadScreen />);
    expect(screen.getByRole("table", { name: "This batch" }).querySelector("[data-highlighted]")).toBeNull();
  });
});
