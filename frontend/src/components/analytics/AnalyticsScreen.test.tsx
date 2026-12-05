import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { lostMarkReasons, sectionBTrend, supportStudents, topics } from "@/data/demo";
import { AnalyticsScreen } from "./AnalyticsScreen";

afterEach(() => vi.restoreAllMocks());

function cells(table: HTMLElement) {
  return within(table)
    .getAllByRole("cell")
    .map((c) => c.textContent);
}

describe("AnalyticsScreen: header", () => {
  it("names the class in the only h1, under the crumb", () => {
    render(<AnalyticsScreen />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Physics, Class 9 Section B$/);
    expect(screen.getByText("Analytics · Annual exam, all 42 scripts approved by you")).toBeInTheDocument();
  });

  it("copies the page link when the report is shared", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    render(<AnalyticsScreen />);
    await user.click(screen.getByRole("button", { name: "Share report" }));
    expect(writeText).toHaveBeenCalledWith(window.location.href);
    expect(await screen.findByRole("button", { name: "Link copied" })).toBeInTheDocument();
  });

  it("goes back to Share report a moment after copying", async () => {
    vi.useFakeTimers();
    vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    try {
      render(<AnalyticsScreen />);
      fireEvent.click(screen.getByRole("button", { name: "Share report" }));
      await act(async () => {});
      expect(screen.getByRole("button", { name: "Link copied" })).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(2500));
      expect(screen.getByRole("button", { name: "Share report" })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("explains what to do when the clipboard refuses", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    render(<AnalyticsScreen />);
    await user.click(screen.getByRole("button", { name: "Share report" }));
    expect(await screen.findByText(/copy the link from the address bar/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Share report" })).toBeInTheDocument();
  });

  it("copes with a browser that has no clipboard", async () => {
    const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
    try {
      render(<AnalyticsScreen />);
      fireEvent.click(screen.getByRole("button", { name: "Share report" }));
      expect(await screen.findByText(/copy the link from the address bar/i)).toBeInTheDocument();
    } finally {
      if (original) Object.defineProperty(navigator, "clipboard", original);
      else Reflect.deleteProperty(navigator, "clipboard");
    }
  });
});

describe("AnalyticsScreen: key numbers", () => {
  it("computes the four KPI cards from the class scores", () => {
    render(<AnalyticsScreen />);
    const kpis = screen.getByRole("region", { name: "Key numbers" });
    const k = within(kpis);
    expect(k.getByText("64%")).toBeInTheDocument();
    expect(k.getByText("+6 points vs Class test 2")).toBeInTheDocument();
    expect(k.getByText("41 of 42")).toBeInTheDocument();
    expect(k.getByText("Pass mark is 10 of 30 (33%)")).toBeInTheDocument();
    expect(k.getByText("27 / 30")).toBeInTheDocument();
    expect(k.getByText("Raisa Kabir, Roll 05")).toBeInTheDocument();
    expect(k.getByText("5 students")).toBeInTheDocument();
    expect(k.getByText("Scored below half (under 15 of 30)")).toBeInTheDocument();
  });

  it("compares the class average with the exam the teacher picks", async () => {
    render(<AnalyticsScreen />);
    const compare = screen.getByRole("combobox", { name: "Compare exams" });
    expect(compare).toHaveValue("Class test 2");
    expect(
      within(compare)
        .getAllByRole("option")
        .map((o) => o.textContent),
    ).toEqual(["Annual exam vs Class test 2", "Annual exam vs Half-yearly", "Annual exam vs Class test 1"]);
    await userEvent.selectOptions(compare, "Half-yearly");
    expect(screen.getByText("+8 points vs Half-yearly")).toBeInTheDocument();
    await userEvent.selectOptions(compare, "Class test 1");
    expect(screen.getByText("+12 points vs Class test 1")).toBeInTheDocument();
  });
});

describe("AnalyticsScreen: topics", () => {
  it("lists the topics weakest first", () => {
    render(<AnalyticsScreen />);
    const items = within(screen.getByRole("list", { name: "Topics, weakest first" })).getAllByRole("listitem");
    const sorted = [...topics].sort((a, b) => a.percent - b.percent);
    expect(items).toHaveLength(sorted.length);
    sorted.forEach((topic, i) => {
      expect(items[i]).toHaveTextContent(topic.name);
      expect(items[i]).toHaveTextContent(`${topic.percent}%`);
    });
    expect(items[0]).toHaveTextContent("Newton's laws of motion");
    expect(items[0]).toHaveTextContent("weakest");
  });

  it("explains why marks were lost in the weakest topic and offers a practice set", () => {
    render(<AnalyticsScreen />);
    const box = screen.getByRole("heading", { name: "Why marks were lost in Newton's laws" }).parentElement!;
    for (const reason of lostMarkReasons) {
      expect(within(box).getByText(reason.reason)).toBeInTheDocument();
      expect(within(box).getByText(`${reason.scripts} scripts`)).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "Make a 5-question practice set on this topic" })).toHaveAttribute(
      "href",
      "/teacher/analytics/practice/?set=class",
    );
  });
});

describe("AnalyticsScreen: charts", () => {
  it("counts the students in each score band", () => {
    render(<AnalyticsScreen />);
    const table = screen.getByRole("table", { name: "Students in each score band, out of 30 marks" });
    expect(
      within(table)
        .getAllByRole("rowheader")
        .map((c) => c.textContent),
    ).toEqual(["0–9", "10–14", "15–19", "20–24", "25–30"]);
    expect(cells(table)).toEqual(["1", "4", "12", "18", "7"]);
    expect(screen.getByText(/Under 15 marks \(below half\): 5 students/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "listed below" })).toHaveAttribute("href", "#support");
  });

  it("shows a band's count on hover", () => {
    render(<AnalyticsScreen />);
    const band = screen.getByTestId("band-15–19");
    fireEvent.pointerEnter(band);
    expect(screen.getByText("12 students scored 15–19")).toBeInTheDocument();
    fireEvent.pointerLeave(band);
    expect(screen.queryByText("12 students scored 15–19")).not.toBeInTheDocument();
    fireEvent.pointerEnter(screen.getByTestId("band-0–9"));
    expect(screen.getByText("1 student scored 0–9")).toBeInTheDocument();
    fireEvent.pointerEnter(screen.getByTestId("band-25–30"));
    expect(screen.getByText("7 students scored 25–30")).toBeInTheDocument();
  });

  it("tracks the class average across the year's exams", () => {
    render(<AnalyticsScreen />);
    const table = screen.getByRole("table", { name: "Class average for each exam this year" });
    expect(
      within(table)
        .getAllByRole("rowheader")
        .map((c) => c.textContent),
    ).toEqual(sectionBTrend.map((e) => e.exam));
    expect(cells(table)).toEqual(["52%", "56%", "58%", "64%"]);
  });

  it("reads out the nearest exam under the pointer", () => {
    render(<AnalyticsScreen />);
    const plot = screen.getByTestId("trend-plot");
    vi.spyOn(plot, "getBoundingClientRect").mockReturnValue({ left: 0, width: 600, top: 0, height: 212 } as DOMRect);
    fireEvent.pointerMove(plot, { clientX: 220 });
    const tip = screen.getByTestId("trend-tooltip");
    expect(tip).toHaveTextContent("56%");
    expect(tip).toHaveTextContent("Half-yearly");
    fireEvent.pointerMove(plot, { clientX: 590 });
    expect(screen.getByTestId("trend-tooltip")).toHaveTextContent("64%Annual");
    fireEvent.pointerLeave(plot);
    expect(screen.queryByTestId("trend-tooltip")).not.toBeInTheDocument();
  });
});

describe("AnalyticsScreen: what changed", () => {
  it("shows the four sample tiles", () => {
    render(<AnalyticsScreen />);
    const panel = screen.getByRole("region", { name: "What changed this exam" });
    const p = within(panel);
    expect(p.getByText("Sample data")).toBeInTheDocument();
    expect(p.getByText("2 min 40 s")).toBeInTheDocument();
    expect(p.getByText("About 9 min by hand")).toBeInTheDocument();
    expect(p.getByText("91%")).toBeInTheDocument();
    expect(p.getByText("You changed 23 of 252")).toBeInTheDocument();
    expect(p.getByText("42 of 42")).toBeInTheDocument();
    expect(p.getByText("+7 points")).toBeInTheDocument();
    expect(p.getByText("Newton's laws, 41% → 48%")).toBeInTheDocument();
  });
});

describe("AnalyticsScreen: students who need support", () => {
  it("is the #support anchor the sidebar links to", () => {
    const { container } = render(<AnalyticsScreen />);
    const section = container.querySelector("#support");
    expect(section).not.toBeNull();
    expect(within(section as HTMLElement).getByRole("heading", { name: "Students who need support" })).toBeInTheDocument();
  });

  it("lists every student below half with score, topics, change and script link", () => {
    render(<AnalyticsScreen />);
    const table = screen.getByRole("table", { name: "Students who need support" });
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(supportStudents.length);

    const [tahmid, mitu, , , nayeem] = rows;
    expect(tahmid).toHaveTextContent("TH");
    expect(tahmid).toHaveTextContent("Tahmid Hasan");
    expect(tahmid).toHaveTextContent("Roll 09");
    expect(tahmid).toHaveTextContent("8 / 30");
    expect(tahmid).toHaveTextContent("Newton's laws");
    expect(tahmid).toHaveTextContent("Units");
    expect(tahmid).toHaveTextContent("3 points down");
    expect(mitu).toHaveTextContent("1 point up");
    expect(nayeem).toHaveTextContent("No change");

    const link = within(tahmid).getByRole("link", { name: "Open script for Tahmid Hasan" });
    expect(link).toHaveAttribute("href", "/teacher/students/?roll=9");
    expect(within(nayeem).getByRole("link", { name: "Open script for Nayeem Hossain" })).toHaveAttribute("href", "/teacher/students/?roll=38");
  });

  it("leads Check practice sets to the practice sets page", () => {
    render(<AnalyticsScreen />);
    expect(screen.getByRole("link", { name: "Check 5 practice sets" })).toHaveAttribute("href", "/teacher/analytics/practice/");
    expect(screen.queryByRole("button", { name: "Check 5 practice sets" })).not.toBeInTheDocument();
    expect(screen.queryByText(/Nothing is sent in this demo/)).not.toBeInTheDocument();
  });
});
