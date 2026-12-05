import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import DashboardPage, { metadata } from "@/app/teacher/(workspace)/page";
import { writeStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";
import { DashboardScreen } from "./DashboardScreen";

beforeEach(() => localStorage.clear());

const ALL_SIX = [1, 2, 3, 4, 5, 6];
const pipelineCount = (label: string) => {
  const pipeline = screen.getByRole("list", { name: "Where the 42 scripts are" });
  const stage = within(pipeline)
    .getAllByRole("listitem")
    .find((item) => within(item).queryByText(label))!;
  return stage.querySelector("span.font-bold")?.textContent;
};

/** Data rows of the exams table (the header row is left out). */
function examRows() {
  const table = screen.getByRole("table", { name: "Your exams" });
  return within(table)
    .getAllByRole("row")
    .filter((row) => within(row).queryAllByRole("columnheader").length === 0);
}

describe("DashboardScreen: header", () => {
  it("greets Shirin for the fixed demo afternoon, with one h1", () => {
    render(<DashboardScreen />);
    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(/^Good afternoon, Shirin$/);
  });

  it("shows the demo date, 4 December 2026, a Friday", () => {
    render(<DashboardScreen />);
    expect(screen.getByText("Friday, 4 December")).toBeInTheDocument();
  });

  it("links to upload scripts and to a new exam", () => {
    render(<DashboardScreen />);
    expect(screen.getByRole("link", { name: "Upload scripts" })).toHaveAttribute("href", "/teacher/upload/");
    expect(screen.getByRole("link", { name: "New exam" })).toHaveAttribute("href", "/teacher/exams/new/");
  });
});

describe("DashboardScreen: waiting for you", () => {
  it("says how many scripts are ready for review", () => {
    render(<DashboardScreen />);
    expect(screen.getByText("Waiting for you")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "14 scripts are ready for your review" })).toBeInTheDocument();
    expect(screen.getByText("Annual exam · Physics · Class 9, Section B")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Rubrix has marked 40 of 42 scripts against your rubric. Three of them have handwriting it wants you to check first.",
      ),
    ).toBeInTheDocument();
  });

  it("shows the six pipeline stages with their counts out of 42", () => {
    render(<DashboardScreen />);
    const pipeline = screen.getByRole("list", { name: "Where the 42 scripts are" });
    const stages = within(pipeline).getAllByRole("listitem");
    const expected = [
      ["42", "Uploaded"],
      ["42", "Cleaned"],
      ["42", "Read"],
      ["40", "Marked by Rubrix"],
      ["26", "Approved by you"],
      ["0", "Released"],
    ];
    expect(stages).toHaveLength(expected.length);
    stages.forEach((stage, i) => {
      const [count, label] = expected[i];
      expect(within(stage).getByText(count)).toBeInTheDocument();
      expect(within(stage).getByText(label)).toBeInTheDocument();
      expect(within(stage).getByText("of 42")).toHaveClass("sr-only");
    });
  });

  it("writes the approved count in red pen", () => {
    render(<DashboardScreen />);
    const pipeline = screen.getByRole("list", { name: "Where the 42 scripts are" });
    const approved = within(pipeline).getByText("26");
    expect(approved).toHaveClass("text-pen");
  });

  it("continues reviewing at the next script", () => {
    render(<DashboardScreen />);
    expect(screen.getByRole("link", { name: "Continue reviewing" })).toHaveAttribute("href", "/teacher/review/");
    expect(screen.getByText("Next: Nusrat Jahan, Roll 17")).toBeInTheDocument();
  });

  it("previews the next script", () => {
    render(<DashboardScreen />);
    expect(screen.getByRole("heading", { level: 3, name: "Next up" })).toBeInTheDocument();
    expect(screen.getByRole("figure", { name: "Nusrat Jahan's answer to question 3, page 2" })).toBeInTheDocument();
    expect(screen.getByText("Roll 17 · 4 pages")).toBeInTheDocument();
    expect(screen.getByText("Suggested 22 / 30 · 1 word to check")).toBeInTheDocument();
  });
});

describe("DashboardScreen: your exams", () => {
  it("lists every exam with its stage, scripts and average", () => {
    render(<DashboardScreen />);
    const rows = examRows();
    expect(rows).toHaveLength(5);
    expect(rows[0]).toHaveTextContent("Annual exam");
    expect(rows[0]).toHaveTextContent("Physics · Class 9, Section B");
    expect(rows[0]).toHaveTextContent("42 / 42");
    expect(rows[0]).toHaveTextContent("In review · 16 left");
    expect(rows[0]).toHaveTextContent("64%");
    expect(rows[1]).toHaveTextContent("Reading scripts");
    expect(rows[1]).toHaveTextContent("18 / 40");
    expect(rows[4]).toHaveTextContent("Rubric draft");
    expect(rows[4]).toHaveTextContent("Higher Math · Class 10, Section A");
  });

  it("filters the exams by stage", async () => {
    const user = userEvent.setup();
    render(<DashboardScreen />);
    const filters = screen.getByRole("group", { name: "Show exams" });
    const all = within(filters).getByRole("button", { name: "All" });
    const progress = within(filters).getByRole("button", { name: "In progress" });
    const released = within(filters).getByRole("button", { name: "Released" });
    expect(all).toHaveAttribute("aria-pressed", "true");
    expect(progress).toHaveAttribute("aria-pressed", "false");

    await user.click(progress);
    expect(progress).toHaveAttribute("aria-pressed", "true");
    expect(all).toHaveAttribute("aria-pressed", "false");
    let rows = examRows();
    expect(rows).toHaveLength(3);
    expect(rows.map((r) => within(r).getByText(/In review|Reading scripts|Rubric draft/).textContent)).toEqual([
      "In review · 16 left",
      "Reading scripts",
      "Rubric draft",
    ]);

    await user.click(released);
    rows = examRows();
    expect(rows).toHaveLength(2);
    for (const row of rows) expect(row).toHaveTextContent("Results released");
    expect(rows[0]).toHaveTextContent("Class test 3");
    expect(rows[1]).toHaveTextContent("Class test 2");

    await user.click(all);
    expect(examRows()).toHaveLength(5);
  });
});

describe("DashboardScreen: needs your eyes", () => {
  it("lists three scripts, each with its next step", () => {
    render(<DashboardScreen />);
    const card = screen.getByRole("region", { name: "Needs your eyes" });
    expect(within(card).getByText("3 scripts")).toBeInTheDocument();
    const items = within(card).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent("Arnob Das · Roll 09");
    expect(items[0]).toHaveTextContent("Page 3 is too blurry to read. Ask for a clearer photo.");
    // Only Nusrat's script is in the demo, so the Q5 check is about her unsure word.
    expect(items[1]).toHaveTextContent("Nusrat Jahan · Roll 17");
    expect(items[1]).toHaveTextContent("Rubrix is only 64% sure of a word in Q5.");
    expect(items[2]).toHaveTextContent("Unnamed script");
    expect(items[2]).toHaveTextContent("No readable roll number on page 1.");
  });

  it("links each action to the exact place that resolves it", () => {
    render(<DashboardScreen />);
    const card = screen.getByRole("region", { name: "Needs your eyes" });
    expect(within(card).getByRole("link", { name: "Request photo" })).toHaveAttribute("href", "/teacher/upload/?roll=9");
    expect(within(card).getByRole("link", { name: "Check Q5" })).toHaveAttribute("href", "/teacher/review/?q=5");
    expect(within(card).getByRole("link", { name: "Match student" })).toHaveAttribute("href", "/teacher/upload/?unmatched=1");
  });

  it("follows what the teacher did on the upload screen", () => {
    localStorage.setItem(
      STORE_KEYS.uploads,
      JSON.stringify({ requested: { 9: new Date(2026, 11, 4, 14, 41).toISOString() }, matched: { unmatched: 19 }, added: [], marked: [] }),
    );
    render(<DashboardScreen />);
    const card = screen.getByRole("region", { name: "Needs your eyes" });
    expect(within(card).getByText("2 scripts")).toBeInTheDocument();
    const items = within(card).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("You asked for a clearer photo at 2:41 pm.");
    expect(within(items[0]).getByRole("link", { name: "See the request" })).toHaveAttribute("href", "/teacher/upload/?roll=9");
    expect(within(card).queryByText("Unnamed script")).not.toBeInTheDocument();
  });
});

describe("DashboardScreen: follows review and release", () => {
  it("counts Nusrat's script as approved once all six questions are", () => {
    localStorage.setItem(STORE_KEYS.review, JSON.stringify({ marks: {}, approved: ALL_SIX, flagged: false }));
    render(<DashboardScreen />);
    expect(screen.getByRole("heading", { level: 2, name: "13 scripts are ready for your review" })).toBeInTheDocument();
    expect(pipelineCount("Approved by you")).toBe("27");
    expect(pipelineCount("Released")).toBe("0");
    expect(screen.getByText("27 approved scripts")).toBeInTheDocument();
    expect(screen.getByText("In review · 15 left")).toBeInTheDocument();
  });

  it("does not count a script with questions still to approve", () => {
    localStorage.setItem(STORE_KEYS.review, JSON.stringify({ marks: {}, approved: [1, 2, 3, 4, 5], flagged: false }));
    render(<DashboardScreen />);
    expect(pipelineCount("Approved by you")).toBe("26");
    expect(screen.getByRole("heading", { level: 2, name: "14 scripts are ready for your review" })).toBeInTheDocument();
  });

  it("shows the approved scripts as released once the results go out", () => {
    localStorage.setItem(STORE_KEYS.review, JSON.stringify({ marks: {}, approved: ALL_SIX, flagged: false }));
    localStorage.setItem(STORE_KEYS.release, JSON.stringify({ released: true, releasedAt: "2026-12-04T09:00:00.000Z" }));
    render(<DashboardScreen />);
    expect(pipelineCount("Released")).toBe("27");
  });

  it("updates while the dashboard is open", () => {
    render(<DashboardScreen />);
    expect(pipelineCount("Approved by you")).toBe("26");
    act(() => writeStore(STORE_KEYS.review, { marks: {}, approved: ALL_SIX, flagged: false }));
    expect(pipelineCount("Approved by you")).toBe("27");
    act(() => writeStore(STORE_KEYS.release, { released: true, releasedAt: null }));
    expect(pipelineCount("Released")).toBe("27");
    act(() => writeStore(STORE_KEYS.release, { released: false, releasedAt: null }));
    expect(pipelineCount("Released")).toBe("0");
  });

  it("ignores saved values it does not understand", () => {
    localStorage.setItem(STORE_KEYS.review, JSON.stringify({ approved: "all" }));
    localStorage.setItem(STORE_KEYS.release, JSON.stringify("yes"));
    render(<DashboardScreen />);
    expect(pipelineCount("Approved by you")).toBe("26");
    expect(pipelineCount("Released")).toBe("0");
  });
});

describe("DashboardScreen: class so far", () => {
  it("shows the weakest topic and the most common slip", () => {
    render(<DashboardScreen />);
    const card = screen.getByRole("region", { name: "Class 9B so far" });
    expect(within(card).getByText("26 approved scripts")).toBeInTheDocument();
    expect(within(card).getByText("Newton's laws of motion")).toBeInTheDocument();
    expect(within(card).getByText("48%")).toBeInTheDocument();
    expect(within(card).getByRole("meter", { name: "Newton's laws of motion" })).toHaveAttribute("aria-valuenow", "48");
    expect(within(card).getByText("Unit of force left out in 29 of 40 marked scripts")).toBeInTheDocument();
    expect(within(card).getByRole("link", { name: "Open class analytics" })).toHaveAttribute("href", "/teacher/analytics/");
  });
});

describe("Teacher dashboard page", () => {
  it("renders the dashboard and names the page", () => {
    render(<DashboardPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Good afternoon, Shirin");
    expect(metadata.title).toBe("Home");
  });
});
