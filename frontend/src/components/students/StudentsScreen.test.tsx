import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { StudentsScreen } from "./StudentsScreen";

function bodyRows() {
  const table = screen.getByRole("table", { name: /Section B students/ });
  const [, body] = within(table).getAllByRole("rowgroup");
  return within(body).queryAllByRole("row");
}

const names = () => bodyRows().map((row) => within(row).getByRole("link").textContent);

afterEach(() => window.history.replaceState(null, "", "/"));

describe("Students roster", () => {
  it("has one h1 and lists all 42 students of Section B", () => {
    render(<StudentsScreen />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Students" })).toBeInTheDocument();
    expect(screen.getByText(/Class 9, Section B/)).toBeInTheDocument();
    expect(bodyRows()).toHaveLength(42);
    expect(screen.getByText("Showing 42 of 42 students")).toBeInTheDocument();
  });

  it("shows roll, score, change since Class test 2 and weakest topic in each row", () => {
    render(<StudentsScreen />);
    const nusratRow = bodyRows().find((row) => within(row).queryByRole("link", { name: "Nusrat Jahan" }))!;
    expect(within(nusratRow).getByText("17")).toBeInTheDocument();
    expect(within(nusratRow).getByText("22 / 30")).toBeInTheDocument();
    expect(within(nusratRow).getByText("3 points up")).toBeInTheDocument();
    expect(within(nusratRow).getByText("Friction")).toBeInTheDocument();
    const tahmidRow = bodyRows().find((row) => within(row).queryByRole("link", { name: "Tahmid Hasan" }))!;
    expect(within(tahmidRow).getByText("Needs support")).toBeInTheDocument();
    expect(within(tahmidRow).getByText("3 points down")).toBeInTheDocument();
  });

  it("finds a student by name or roll, and says when nobody matches", async () => {
    const user = userEvent.setup();
    render(<StudentsScreen />);
    const search = screen.getByRole("searchbox", { name: "Find a student or roll" });
    await user.type(search, "17");
    expect(names()).toEqual(["Nusrat Jahan"]);
    await user.clear(search);
    await user.type(search, "raisa");
    expect(names()).toEqual(["Raisa Kabir"]);
    await user.clear(search);
    await user.type(search, "zzz");
    expect(bodyRows()).toHaveLength(0);
    expect(screen.getByText("No students match “zzz”.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(search).toHaveValue("");
    expect(bodyRows()).toHaveLength(42);
  });

  it("filters to the students who need support, or who are improving", async () => {
    const user = userEvent.setup();
    render(<StudentsScreen />);
    const filters = screen.getByRole("group", { name: "Show students" });
    const support = within(filters).getByRole("button", { name: /^Needs support/ });
    expect(support).toHaveAccessibleName("Needs support 5");
    await user.click(support);
    expect(support).toHaveAttribute("aria-pressed", "true");
    expect(names()).toEqual(["Tahmid Hasan", "Sadia Islam", "Mitu Akter", "Rashed Karim", "Nayeem Hossain"]);
    expect(screen.getByText("Showing 5 of 42 students")).toBeInTheDocument();

    await user.click(within(filters).getByRole("button", { name: /^Improving/ }));
    expect(bodyRows()).toHaveLength(14);
    expect(names()).toContain("Nusrat Jahan");

    await user.click(within(filters).getByRole("button", { name: /^All/ }));
    expect(bodyRows()).toHaveLength(42);
  });

  it("sorts by roll or by score", async () => {
    const user = userEvent.setup();
    render(<StudentsScreen />);
    expect(names()[0]).toBe("Abrar Faiyaz");
    const sort = screen.getByRole("group", { name: "Sort by" });
    await user.click(within(sort).getByRole("button", { name: "Score" }));
    expect(within(sort).getByRole("button", { name: "Score" })).toHaveAttribute("aria-pressed", "true");
    expect(names()[0]).toBe("Raisa Kabir");
    expect(names().at(-1)).toBe("Tahmid Hasan");
    await user.click(within(sort).getByRole("button", { name: "Roll" }));
    expect(names()[0]).toBe("Abrar Faiyaz");
  });

  it("links every student to their own panel", () => {
    render(<StudentsScreen />);
    expect(screen.getByRole("link", { name: "Nusrat Jahan" })).toHaveAttribute("href", "/teacher/students/?roll=17");
  });
});

describe("Student panel", () => {
  it("opens for the student clicked, with marks, history, weakest topic and next steps", async () => {
    const user = userEvent.setup();
    render(<StudentsScreen />);
    await user.click(screen.getByRole("link", { name: "Nusrat Jahan" }));
    expect(window.location.search).toBe("?roll=17");

    const panel = screen.getByRole("dialog", { name: "Nusrat Jahan" });
    expect(within(panel).getByText("Roll 17 · Class 9, Section B")).toBeInTheDocument();
    expect(within(panel).getByText("Improving")).toBeInTheDocument();
    const score = within(panel).getByRole("region", { name: "Annual exam" });
    expect(within(score).getByText("22 / 30")).toBeInTheDocument();
    expect(within(score).getByText("73%")).toBeInTheDocument();
    expect(within(score).getByText("3 points up since Class test 2")).toBeInTheDocument();

    const history = within(panel).getByRole("table", { name: /Nusrat Jahan's marks in each exam/ });
    expect(within(history).getAllByRole("row")).toHaveLength(5);
    expect(within(history).getByRole("row", { name: "Class test 1 18 / 30 60% 52%" })).toBeInTheDocument();
    expect(within(history).getByRole("row", { name: "Annual 22 / 30 73% 64%" })).toBeInTheDocument();

    expect(within(panel).getByRole("heading", { level: 3, name: "Weakest topic" })).toBeInTheDocument();
    expect(within(panel).getByText("Friction")).toBeInTheDocument();
    expect(within(panel).getByText(/Class average on this topic: 59%/)).toBeInTheDocument();

    expect(within(panel).getByRole("link", { name: "Open script" })).toHaveAttribute("href", "/teacher/review/");
    expect(within(panel).getByRole("link", { name: "See as student" })).toHaveAttribute("href", "/student/");
  });

  it("opens from ?roll= and points a support student to analytics", () => {
    render(<StudentsScreen urlRoll={9} />);
    const panel = screen.getByRole("dialog", { name: "Tahmid Hasan" });
    expect(within(panel).getByText("Needs support")).toBeInTheDocument();
    expect(within(panel).getByText("3 points down since Class test 2")).toBeInTheDocument();
    expect(within(panel).getByRole("link", { name: "Open in analytics" })).toHaveAttribute("href", "/teacher/analytics/#support");
  });

  it("gives other students the class analytics", () => {
    render(<StudentsScreen urlRoll={5} />);
    const panel = screen.getByRole("dialog", { name: "Raisa Kabir" });
    expect(within(panel).getByText("1 point down since Class test 2")).toBeInTheDocument();
    expect(within(panel).getByRole("link", { name: "Class analytics" })).toHaveAttribute("href", "/teacher/analytics/");
  });

  it("follows the address when it changes, as with Back and Forward", () => {
    const { rerender } = render(<StudentsScreen urlRoll={null} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    rerender(<StudentsScreen urlRoll={17} />);
    expect(screen.getByRole("dialog", { name: "Nusrat Jahan" })).toBeInTheDocument();
    rerender(<StudentsScreen urlRoll={null} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("ignores a roll that is not in the class", () => {
    render(<StudentsScreen urlRoll={99} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes with the close button or Escape and gives focus back", async () => {
    const user = userEvent.setup();
    render(<StudentsScreen />);
    const link = screen.getByRole("link", { name: "Nusrat Jahan" });
    await user.click(link);
    await user.click(screen.getByRole("button", { name: "Close student details" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(link).toHaveFocus();
    expect(window.location.search).toBe("");

    await user.click(screen.getByRole("link", { name: "Sadia Islam" }));
    expect(screen.getByRole("dialog", { name: "Sadia Islam" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sadia Islam" })).toHaveFocus();
  });

  it("gives focus back to the student's row when it opened from the address", async () => {
    const user = userEvent.setup();
    render(<StudentsScreen urlRoll={17} />);
    await user.click(screen.getByRole("button", { name: "Close student details" }));
    expect(screen.getByRole("link", { name: "Nusrat Jahan" })).toHaveFocus();
  });
});
