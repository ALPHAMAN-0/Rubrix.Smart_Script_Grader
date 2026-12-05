import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import UploadPage, { metadata } from "@/app/teacher/(workspace)/upload/page";
import { UploadScreen } from "./UploadScreen";

vi.mock("next/navigation", () => ({
  usePathname: () => "/teacher/upload/",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(""),
}));

beforeEach(() => localStorage.clear());

function batchTable() {
  return screen.getByRole("table", { name: "This batch" });
}

/** Data rows of the batch table (the header row is left out). */
function batchRows() {
  return within(batchTable())
    .getAllByRole("row")
    .filter((row) => within(row).queryAllByRole("columnheader").length === 0);
}

function rowNames() {
  return batchRows().map((row) => within(row).getAllByRole("cell")[0].querySelector("[data-name]")?.textContent);
}

const pdf = (name = "roll-19.pdf", size = 2_516_582) => {
  const file = new File(["%PDF"], name, { type: "application/pdf" });
  Object.defineProperty(file, "size", { value: size });
  return file;
};

describe("UploadScreen: header", () => {
  it("names the exam and has one h1", () => {
    render(<UploadScreen />);
    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(/^Upload answer scripts$/);
    expect(screen.getByText("Annual exam · Physics · Class 9, Section A")).toBeInTheDocument();
  });

  it("counts the students uploaded so far and the scripts ready to mark", () => {
    render(<UploadScreen />);
    expect(screen.getByText("18 of 40 students uploaded")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mark the 15 ready scripts" })).toBeEnabled();
  });
});

describe("UploadScreen: dropzone", () => {
  let fetchSpy: ReturnType<typeof vi.fn>;
  let xhrOpen: ReturnType<typeof vi.spyOn>;
  let beacon: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    beacon = vi.fn();
    Object.defineProperty(navigator, "sendBeacon", { value: beacon, configurable: true });
    xhrOpen = vi.spyOn(XMLHttpRequest.prototype, "open");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    xhrOpen.mockRestore();
  });

  it("offers a real file picker for PDFs and photos", () => {
    render(<UploadScreen />);
    expect(screen.getByRole("heading", { level: 2, name: "Drop scanned PDFs or phone photos here" })).toBeInTheDocument();
    const input = screen.getByLabelText("Choose files");
    expect(input).toHaveAttribute("type", "file");
    expect(input).toHaveAttribute("multiple");
    expect(input).toHaveAttribute("accept", ".pdf,.jpg,.jpeg,.png");
    expect(screen.getByText("PDF, JPG or PNG · up to 40 MB each")).toBeInTheDocument();
  });

  it("lists chosen files locally, sends nothing, and removes them", async () => {
    const user = userEvent.setup();
    render(<UploadScreen />);
    await user.upload(screen.getByLabelText("Choose files"), [pdf(), pdf("page-2.jpg", 840_000)]);

    const queue = screen.getByRole("list", { name: "Chosen files" });
    const items = within(queue).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("roll-19.pdf");
    expect(items[0]).toHaveTextContent("2.4 MB");
    expect(items[1]).toHaveTextContent("page-2.jpg");
    expect(items[1]).toHaveTextContent("820 KB");
    expect(screen.queryByText(/full version/)).not.toBeInTheDocument();
    expect(screen.getByText(/These files stay on this device/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add to batch" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove roll-19.pdf" }));
    expect(within(screen.getByRole("list", { name: "Chosen files" })).getAllByRole("listitem")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Remove page-2.jpg" }));
    expect(screen.queryByRole("list", { name: "Chosen files" })).not.toBeInTheDocument();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhrOpen).not.toHaveBeenCalled();
    expect(beacon).not.toHaveBeenCalled();
  });

  it("takes dropped files and turns away other types and huge files", () => {
    render(<UploadScreen />);
    const zone = screen.getByRole("region", { name: "Drop scanned PDFs or phone photos here" });

    fireEvent.dragEnter(zone, { dataTransfer: { files: [], types: ["Files"] } });
    expect(zone).toHaveAttribute("data-dragging", "true");
    fireEvent.dragOver(zone, { dataTransfer: { files: [], types: ["Files"] } });
    fireEvent.dragLeave(zone, { dataTransfer: { files: [], types: ["Files"] } });
    expect(zone).toHaveAttribute("data-dragging", "false");

    const notes = new File(["x"], "notes.docx", { type: "application/msword" });
    fireEvent.drop(zone, { dataTransfer: { files: [pdf("stack.pdf"), notes, pdf("huge.pdf", 41 * 1024 * 1024)] } });
    expect(zone).toHaveAttribute("data-dragging", "false");

    const items = within(screen.getByRole("list", { name: "Chosen files" })).getAllByRole("listitem");
    expect(items).toHaveLength(1);
    expect(items[0]).toHaveTextContent("stack.pdf");
    expect(screen.getByText("notes.docx is not a PDF, JPG or PNG.")).toBeInTheDocument();
    expect(screen.getByText("huge.pdf is over 40 MB.")).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhrOpen).not.toHaveBeenCalled();
  });
});

describe("UploadScreen: phone camera", () => {
  it("explains how to photograph pages, with a decorative code", () => {
    render(<UploadScreen />);
    const card = screen.getByRole("region", { name: "Use your phone camera" });
    expect(within(card).getByText(/Scan this code, then photograph each page/)).toBeInTheDocument();
    for (const tip of ["Daylight is fine, shadows are removed", "Tilted pages are straightened", "Photos are grouped by roll number"]) {
      expect(within(card).getByText(tip)).toBeInTheDocument();
    }
    expect(card.querySelector("svg[data-qr]")).toHaveAttribute("aria-hidden", "true");
  });
});

describe("UploadScreen: this batch", () => {
  it("sums up the batch by status", () => {
    render(<UploadScreen />);
    expect(screen.getByText("15 ready")).toBeInTheDocument();
    expect(screen.getByText("2 in progress")).toBeInTheDocument();
    expect(screen.getByText("2 need you")).toBeInTheDocument();
  });

  it("shows the first 8 of 19 scripts, with rolls and statuses", () => {
    render(<UploadScreen />);
    const rows = batchRows();
    expect(rows).toHaveLength(8);
    expect(rowNames()).toEqual([
      "Afsana Mimi",
      "Rakibul Hasan",
      "Jannatul Ferdous",
      "Mahin Chowdhury",
      "Tasnim Rahman",
      "Arnob Das",
      "Unmatched script",
      "Sabbir Ahmed",
    ]);
    expect(rows[0]).toHaveTextContent("Roll 01");
    expect(rows[0]).toHaveTextContent("Straightened 2°, shadow removed");
    expect(rows[0]).toHaveTextContent("96% sure");
    expect(rows[0]).toHaveTextContent("Ready to mark");
    expect(rows[3]).toHaveTextContent("Cleaning");
    expect(rows[4]).toHaveTextContent("Reading handwriting");
    expect(rows[5]).toHaveTextContent("Page 3 too blurry");
    expect(rows[5]).toHaveTextContent("Needs a clearer photo");
    expect(rows[6]).toHaveTextContent("No roll number found");
    expect(rows[6]).toHaveTextContent("Roll number not found");
    expect(screen.getByText("Showing 8 of 19 scripts")).toBeInTheDocument();
  });

  it("pages through the batch, 8 scripts at a time", async () => {
    const user = userEvent.setup();
    render(<UploadScreen />);
    const pages = screen.getByRole("navigation", { name: "Batch pages" });
    const buttons = within(pages).getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["1", "2", "3"]);
    expect(within(pages).getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");

    await user.click(within(pages).getByRole("button", { name: "Page 2" }));
    expect(within(pages).getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    expect(within(pages).getByRole("button", { name: "Page 1" })).not.toHaveAttribute("aria-current");
    expect(batchRows()).toHaveLength(8);
    expect(rowNames()[0]).toBe("Farzana Haque");
    expect(screen.getByText("Showing 8 of 19 scripts")).toBeInTheDocument();

    await user.click(within(pages).getByRole("button", { name: "Page 3" }));
    expect(rowNames()).toEqual(["Ayaan Kabir", "Mehnaz Hossain", "Fahim Uddin"]);
    expect(screen.getByText("Showing 3 of 19 scripts")).toBeInTheDocument();
  });

  it("finds a student by name", async () => {
    const user = userEvent.setup();
    render(<UploadScreen />);
    await user.click(screen.getByRole("button", { name: "Page 3" }));
    await user.type(screen.getByRole("searchbox", { name: "Find a student or roll" }), "tasnim");
    expect(rowNames()).toEqual(["Tasnim Rahman"]);
    expect(screen.getByText("Showing 1 of 19 scripts")).toBeInTheDocument();
    expect(within(screen.getByRole("navigation", { name: "Batch pages" })).getAllByRole("button")).toHaveLength(1);
  });

  it("finds a student by roll number", async () => {
    const user = userEvent.setup();
    render(<UploadScreen />);
    const search = screen.getByRole("searchbox", { name: "Find a student or roll" });
    await user.type(search, "12");
    expect(rowNames()).toEqual(["Sabbir Ahmed"]);
    await user.clear(search);
    await user.type(search, "Roll 03");
    expect(rowNames()).toEqual(["Jannatul Ferdous"]);
    await user.clear(search);
    await user.type(search, "9");
    expect(rowNames()).toEqual(["Arnob Das"]);
  });

  it("says so when nothing matches", async () => {
    const user = userEvent.setup();
    render(<UploadScreen />);
    await user.type(screen.getByRole("searchbox", { name: "Find a student or roll" }), "zzz");
    expect(batchRows()).toHaveLength(1);
    expect(screen.getByText("No student or roll matches “zzz”.")).toBeInTheDocument();
    expect(screen.getByText("Showing 0 of 19 scripts")).toBeInTheDocument();
  });
});

describe("UploadScreen: clean-up preview", () => {
  it("shows what the clean-up did to one page", () => {
    render(<UploadScreen />);
    const card = screen.getByRole("region", { name: "Clean-up preview" });
    expect(within(card).getByText("Jannatul Ferdous · Roll 03 · page 2")).toBeInTheDocument();
    expect(within(card).getByText("Phone photo")).toBeInTheDocument();
    expect(within(card).getByText("After clean-up")).toBeInTheDocument();
    const steps = within(within(card).getByRole("list")).getAllByRole("listitem");
    expect(steps.map((s) => s.textContent)).toEqual([
      "Straightened by 5°",
      "Lamp shadow removed",
      "Faint ink made darker",
      "Stack split into 5 pages",
    ]);
    expect(within(card).getByText(/This runs before the handwriting is read/)).toBeInTheDocument();
  });
});

describe("Upload page", () => {
  it("renders the upload screen and names the page", () => {
    render(<UploadPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Upload answer scripts");
    expect(metadata.title).toBe("Upload answer scripts");
  });
});
