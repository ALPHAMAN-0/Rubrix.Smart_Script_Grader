import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { teacherExams } from "@/data/demo";
import { EXAM_LIST_FILTERS, examAction, filterExamList, rubricSummary } from "@/data/exams";
import { ExamsScreen } from "./ExamsScreen";

function rows() {
  const table = screen.getByRole("table", { name: "Your exams" });
  const [, body] = within(table).getAllByRole("rowgroup");
  return within(body).queryAllByRole("row");
}

const rowFor = (name: string, cls: string) =>
  rows().find((row) => within(row).queryByText(name) && within(row).queryByText(new RegExp(cls)))!;

describe("Exams & rubrics list", () => {
  it("has one h1, a summary and a New exam button", () => {
    render(<ExamsScreen />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Exams & rubrics" })).toBeInTheDocument();
    expect(screen.getByText("5 exams · 2 in progress · 2 released · 1 draft")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "New exam" })).toHaveAttribute("href", "/teacher/exams/new/");
  });

  it("lists every exam with its rubric, scripts, stage, class average and last update", () => {
    render(<ExamsScreen />);
    expect(rows()).toHaveLength(teacherExams.length);
    const annualB = rowFor("Annual exam", "Class 9, Section B");
    expect(within(annualB).getByText("6 questions · 30 marks")).toBeInTheDocument();
    expect(within(annualB).getByText("42 / 42")).toBeInTheDocument();
    expect(within(annualB).getByText("In review · 16 left")).toBeInTheDocument();
    expect(within(annualB).getByText("64%")).toBeInTheDocument();
    expect(within(annualB).getByText("Today")).toBeInTheDocument();
    const draft = rowFor("Model test", "Higher Math");
    expect(within(draft).getByText("Rubric draft")).toBeInTheDocument();
    expect(within(draft).getByText("—")).toBeInTheDocument();
    expect(screen.getByText("Showing 5 of 5 exams")).toBeInTheDocument();
  });

  it("sends each exam's next step somewhere real", () => {
    render(<ExamsScreen />);
    const action = (name: string, cls: string) => within(rowFor(name, cls)).getByRole("link");
    expect(action("Annual exam", "Class 9, Section B")).toHaveAttribute("href", "/teacher/review/");
    expect(action("Annual exam", "Class 9, Section B")).toHaveAccessibleName("Continue review: Annual exam, Physics · Class 9, Section B");
    expect(action("Annual exam", "Class 9, Section A")).toHaveAttribute("href", "/teacher/upload/");
    expect(action("Annual exam", "Class 9, Section A")).toHaveTextContent("Upload scripts");
    expect(action("Class test 3", "Class 10")).toHaveAttribute("href", "/teacher/analytics/");
    expect(action("Class test 2", "Class 9")).toHaveTextContent("See results");
    expect(action("Model test", "Higher Math")).toHaveAttribute("href", "/teacher/exams/new/");
    expect(action("Model test", "Higher Math")).toHaveTextContent("Finish rubric");
  });

  it("filters by stage", async () => {
    const user = userEvent.setup();
    render(<ExamsScreen />);
    const group = screen.getByRole("group", { name: "Show exams" });
    const progress = within(group).getByRole("button", { name: "In progress 2" });
    await user.click(progress);
    expect(progress).toHaveAttribute("aria-pressed", "true");
    expect(within(group).getByRole("button", { name: "All 5" })).toHaveAttribute("aria-pressed", "false");
    expect(rows()).toHaveLength(2);
    await user.click(within(group).getByRole("button", { name: "Released 2" }));
    expect(rows().map((r) => within(r).getByText(/^Class test/).textContent)).toEqual(["Class test 3", "Class test 2"]);
    await user.click(within(group).getByRole("button", { name: "Drafts 1" }));
    expect(rows()).toHaveLength(1);
    expect(screen.getByText("Showing 1 of 5 exams")).toBeInTheDocument();
  });

  it("searches by exam, class or subject and can clear an empty search", async () => {
    const user = userEvent.setup();
    render(<ExamsScreen />);
    const search = screen.getByRole("searchbox", { name: "Find an exam, class or subject" });
    await user.type(search, "class 10");
    expect(rows()).toHaveLength(2);
    await user.clear(search);
    await user.type(search, "math");
    expect(rows()).toHaveLength(1);
    await user.clear(search);
    await user.type(search, "chemistry");
    expect(rows()).toHaveLength(0);
    expect(screen.getByText("No exams match “chemistry”.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(search).toHaveValue("");
    expect(rows()).toHaveLength(5);
  });
});

describe("exam list data", () => {
  it("maps every stage to a next step", () => {
    expect(teacherExams.map((e) => examAction(e).label)).toEqual([
      "Continue review",
      "Upload scripts",
      "See results",
      "See results",
      "Finish rubric",
    ]);
  });

  it("has a rubric line for every exam, with a fallback", () => {
    for (const exam of teacherExams) expect(rubricSummary(exam)).not.toBe("");
    expect(rubricSummary({ ...teacherExams[0], name: "Unknown" })).toBe("Rubric saved");
  });

  it("combines filter and search", () => {
    expect(EXAM_LIST_FILTERS.map((f) => f.value)).toEqual(["all", "progress", "released", "drafts"]);
    expect(filterExamList(teacherExams, "released", "class 9")).toHaveLength(1);
    expect(filterExamList(teacherExams, "all", "  ")).toHaveLength(5);
  });
});
