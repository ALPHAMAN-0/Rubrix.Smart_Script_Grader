import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { STORE_KEYS } from "@/lib/store-keys";
import { ExamDetailsScreen } from "./ExamDetailsScreen";

beforeEach(() => localStorage.clear());

const saved = () => JSON.parse(localStorage.getItem(STORE_KEYS.exam) ?? "null");
const glance = () => screen.getByRole("region", { name: "At a glance" });
const field = (name: string) => screen.getByLabelText(name);

describe("ExamDetailsScreen", () => {
  it("is step 1 of setting up the exam, under the exam's own title", () => {
    render(<ExamDetailsScreen />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Annual exam · Physics, Class 9$/);
    expect(screen.getByRole("heading", { level: 2, name: "Exam details" })).toBeInTheDocument();
    expect(screen.getByText("Step 1 of 4")).toBeInTheDocument();
    const steps = within(screen.getByRole("navigation", { name: "Exam setup steps" })).getAllByRole("link");
    expect(steps[0]).toHaveAttribute("aria-current", "step");
    expect(steps[0]).toHaveAttribute("href", "/teacher/exams/new/details/");
    expect(steps.filter((s) => s.textContent?.includes("Done:"))).toHaveLength(0);
  });

  it("goes on to the questions, from the header and the form", () => {
    render(<ExamDetailsScreen />);
    const next = screen.getAllByRole("link", { name: "Next: questions & rubric" });
    expect(next).toHaveLength(2);
    for (const link of next) expect(link).toHaveAttribute("href", "/teacher/exams/new/");
    expect(screen.getByRole("link", { name: "Preview as student" })).toHaveAttribute("href", "/student/");
    expect(screen.getByText("Saved 2 min ago")).toBeInTheDocument();
  });

  it("shows the sample exam's details", () => {
    render(<ExamDetailsScreen />);
    expect(field("Exam name")).toHaveValue("Annual exam");
    expect(field("Subject")).toHaveValue("Physics");
    expect(field("Class")).toHaveValue("Class 9");
    expect(field("Section")).toHaveValue("B");
    expect(field("Date")).toHaveValue("2026-11-26");
    expect(field("Starts at")).toHaveValue("10:00");
    expect(field("Time allowed")).toHaveValue("90");
    expect(within(field("Time allowed")).getByRole("option", { selected: true })).toHaveTextContent("1 hour 30 minutes");
    expect(field("Full marks")).toHaveValue(30);
    expect(field("Pass mark")).toHaveValue(10);
    expect(screen.getByText("33% of full marks.")).toBeInTheDocument();
    expect(screen.getByText("Questions add up to 30 of 30 marks")).toHaveAttribute("data-tone", "ok");
  });

  it("sums the exam up at a glance", () => {
    render(<ExamDetailsScreen />);
    const items = within(glance()).getAllByRole("listitem").map((li) => li.textContent);
    expect(items).toEqual([
      "Thursday, 26 November 2026",
      "10:00, 1 hour 30 minutes",
      "Class 9, Section B · 42 students",
      "6 questions · 30 marks",
      "Pass mark 10 of 30 (33%)",
    ]);
    expect(glance()).toHaveTextContent("Changes are saved in this browser as you type. Nothing is sent anywhere.");
  });

  it("saves every change and shows it in the title and the summary", async () => {
    const { unmount } = render(<ExamDetailsScreen />);
    await userEvent.clear(field("Exam name"));
    await userEvent.type(field("Exam name"), "Half-yearly exam");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Half-yearly exam · Physics, Class 9");
    await userEvent.selectOptions(field("Subject"), "Chemistry");
    await userEvent.selectOptions(field("Class"), "Class 10");
    await userEvent.selectOptions(field("Section"), "A");
    fireEvent.change(field("Date"), { target: { value: "2026-12-10" } });
    fireEvent.change(field("Starts at"), { target: { value: "09:30" } });
    await userEvent.selectOptions(field("Time allowed"), "60");

    const items = within(glance()).getAllByRole("listitem").map((li) => li.textContent);
    expect(items.slice(0, 3)).toEqual(["Thursday, 10 December 2026", "09:30, 1 hour", "Class 10, Section A · 40 students"]);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Half-yearly exam · Chemistry, Class 10");
    expect(screen.getByText(/^Saved at \d\d:\d\d$/)).toBeInTheDocument();
    expect(saved().details).toMatchObject({
      name: "Half-yearly exam",
      subject: "Chemistry",
      classLabel: "Class 10",
      section: "A",
      date: "2026-12-10",
      startTime: "09:30",
      duration: 60,
    });

    unmount();
    render(<ExamDetailsScreen />);
    expect(field("Exam name")).toHaveValue("Half-yearly exam");
  });

  it("leaves out the class size for a section with no list", async () => {
    render(<ExamDetailsScreen />);
    await userEvent.selectOptions(field("Section"), "C");
    expect(within(glance()).getByText("Class 9, Section C")).toBeInTheDocument();
  });

  it("checks the questions against new full marks and keeps the pass mark below them", async () => {
    render(<ExamDetailsScreen />);
    const full = field("Full marks");
    await userEvent.clear(full);
    await userEvent.type(full, "40");
    expect(screen.getByText("Questions add up to 30 of 40 marks")).toHaveAttribute("data-tone", "warn");
    expect(screen.getByText("25% of full marks.")).toBeInTheDocument();
    expect(saved().details.fullMarks).toBe(40);

    const pass = field("Pass mark");
    await userEvent.clear(pass);
    await userEvent.type(pass, "45");
    expect(pass).toHaveAttribute("aria-invalid", "true");
    expect(pass).toHaveAccessibleDescription(/Enter a pass mark from 0 to 40\./);
    expect(saved().details.passMark).toBe(4);
    fireEvent.blur(pass);
    expect(pass).toHaveValue(4);
  });

  it("does not let full marks drop below the pass mark", async () => {
    render(<ExamDetailsScreen />);
    const full = field("Full marks");
    await userEvent.clear(full);
    await userEvent.type(full, "5");
    expect(full).toHaveAttribute("aria-invalid", "true");
    expect(full).toHaveAccessibleDescription(/Enter full marks from 10 to 100\./);
    expect(screen.getByText("Questions add up to 30 of 30 marks")).toBeInTheDocument();
  });
});
