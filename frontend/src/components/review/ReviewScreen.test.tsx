import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { nusratAnswers, q3 } from "@/data/demo";
import { ReviewScreen } from "./ReviewScreen";

const ADD_HALF_TO_POINT_2 = "Add half a mark to Writes F = ma and the unit of force";

function setup() {
  const user = userEvent.setup();
  render(<ReviewScreen />);
  return { user };
}

const scriptTotal = () => screen.getByRole("group", { name: "Script total" });
const answers = () => screen.getByRole("list", { name: "Answers" });
const currentAnswer = () => within(answers()).getByRole("listitem", { current: true });
const sheet = () => screen.getByRole("figure", { name: /Nusrat Jahan's answer to question 3/ });

describe("ReviewScreen: top bar", () => {
  it("names the student in the only h1, with her roll and the exam", () => {
    setup();
    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(/^Nusrat Jahan$/);
    expect(screen.getByText("Roll 17")).toBeInTheDocument();
    expect(screen.getByText("Annual exam · Physics · Class 9, Section B")).toBeInTheDocument();
  });

  it("leads back to the teacher home", () => {
    setup();
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/teacher/");
  });

  it("shows where this script sits in the batch", () => {
    setup();
    expect(screen.getByText("Script 18 of 42")).toBeInTheDocument();
    expect(screen.getByText("26 approved")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Scripts approved" })).toHaveAttribute("aria-valuenow", "26");
  });

  it("explains that the other scripts open in the full version", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Next script" }));
    expect(screen.getByText(/Script 19 opens in the full version/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Previous script" }));
    expect(screen.getByText(/Script 17 opens in the full version/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Dismiss note" }));
    expect(screen.queryByText(/opens in the full version/)).not.toBeInTheDocument();
  });

  it("flags and unflags the script", async () => {
    const { user } = setup();
    const flag = screen.getByRole("button", { name: "Flag script" });
    expect(flag).toHaveAttribute("aria-pressed", "false");
    await user.click(flag);
    expect(screen.getByRole("button", { name: "Flagged" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Flagged" }));
    expect(screen.getByRole("button", { name: "Flag script" })).toHaveAttribute("aria-pressed", "false");
  });
});

describe("ReviewScreen: answers navigator", () => {
  it("lists all six answers with their state and marks, question 3 current", () => {
    setup();
    expect(screen.getByRole("heading", { level: 2, name: "Answers" })).toBeInTheDocument();
    expect(screen.getByText("6 questions")).toBeInTheDocument();
    const items = within(answers()).getAllByRole("listitem");
    expect(items).toHaveLength(nusratAnswers.length);
    nusratAnswers.forEach((answer, i) => {
      expect(items[i]).toHaveTextContent(answer.title);
    });
    expect(items[0]).toHaveTextContent("Approved");
    expect(items[0]).toHaveTextContent(/3\s*\/3/);
    expect(items[3]).toHaveTextContent("Marked by Rubrix");
    expect(items[4]).toHaveTextContent("Check handwriting");
    expect(currentAnswer()).toHaveTextContent("Newton's second law");
    expect(currentAnswer()).toHaveTextContent("Reviewing now");
    expect(currentAnswer()).toHaveTextContent(/3\.5\s*\/5/);
  });

  it("totals the script out of 30 and counts the approved answers", () => {
    setup();
    expect(scriptTotal()).toHaveTextContent(/22\s*\/\s*30/);
    expect(scriptTotal()).toHaveTextContent("2 of 6 answers approved");
    const segments = within(scriptTotal()).getAllByTestId("approval-segment");
    expect(segments.map((s) => s.dataset.state)).toEqual(["approved", "approved", "reviewing", "pending", "pending", "pending"]);
  });
});

describe("ReviewScreen: live marks", () => {
  it("starts with the accept button showing the suggested 3.5 marks", () => {
    setup();
    expect(screen.getByRole("button", { name: "Accept 3.5 marks" })).toBeEnabled();
  });

  it("follows a stepper change in the script total, the answer list, the sheet and the accept button", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: ADD_HALF_TO_POINT_2 }));
    expect(scriptTotal()).toHaveTextContent(/22\.5\s*\/\s*30/);
    expect(currentAnswer()).toHaveTextContent(/4\s*\/5/);
    expect(screen.getByRole("button", { name: "Accept 4 marks" })).toBeInTheDocument();
    // Point 2 now reads +1 in the margin, like point 3.
    expect(within(sheet()).getAllByText("+1")).toHaveLength(2);
    expect(within(sheet()).getByText("4")).toBeInTheDocument();
  });
});

describe("ReviewScreen: script viewer", () => {
  it("hides the red pen when the Rubrix marks switch is turned off", async () => {
    const { user } = setup();
    const marks = screen.getByRole("switch", { name: "Rubrix marks" });
    expect(marks).toHaveAttribute("aria-checked", "true");
    expect(within(sheet()).getByText("unit?")).toBeInTheDocument();
    await user.click(marks);
    expect(marks).toHaveAttribute("aria-checked", "false");
    expect(within(sheet()).queryByText("unit?")).not.toBeInTheDocument();
    await user.click(marks);
    expect(within(sheet()).getByText("unit?")).toBeInTheDocument();
  });

  it("zooms in and out in 25% steps between 75% and 150%", async () => {
    const { user } = setup();
    const zoomIn = screen.getByRole("button", { name: "Zoom in" });
    const zoomOut = screen.getByRole("button", { name: "Zoom out" });
    expect(screen.getByText("100%")).toBeInTheDocument();
    await user.click(zoomIn);
    expect(screen.getByText("125%")).toBeInTheDocument();
    await user.click(zoomIn);
    expect(screen.getByText("150%")).toBeInTheDocument();
    expect(zoomIn).toBeDisabled();
    await user.click(zoomOut);
    await user.click(zoomOut);
    await user.click(zoomOut);
    expect(screen.getByText("75%")).toBeInTheDocument();
    expect(zoomOut).toBeDisabled();
    expect(zoomIn).toBeEnabled();
  });

  it("marks page 2 as the page on screen and explains the other pages", async () => {
    const { user } = setup();
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    await user.click(screen.getByRole("button", { name: "Page 3" }));
    expect(screen.getByText(/Page 3 opens in the full version/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Page 3" })).not.toHaveAttribute("aria-current");
    await user.click(screen.getByRole("button", { name: "Page 2" }));
    expect(screen.queryByText(/opens in the full version/)).not.toBeInTheDocument();
  });

  it("switches between the cleaned scan and the original photo", async () => {
    const { user } = setup();
    const cleaned = screen.getByRole("button", { name: "Cleaned scan" });
    const photo = screen.getByRole("button", { name: "Original photo" });
    expect(cleaned).toHaveAttribute("aria-pressed", "true");
    await user.click(photo);
    expect(photo).toHaveAttribute("aria-pressed", "true");
    expect(cleaned).toHaveAttribute("aria-pressed", "false");
    expect(sheet().closest("[data-view]")).toHaveAttribute("data-view", "photo");
  });

  it("lists what the cleanup did to the photo", () => {
    setup();
    for (const step of ["Straightened 3°", "Shadow removed", "Handwriting read · 94% sure", "1 word to check"]) {
      expect(screen.getByText(step)).toBeInTheDocument();
    }
  });
});

describe("ReviewScreen: rubric panel", () => {
  it("shows the drafted feedback in Bangla and switches to English", async () => {
    const { user } = setup();
    const feedback = screen.getByLabelText("Feedback Nusrat will see");
    expect(feedback).toHaveValue(q3.feedbackBn);
    expect(screen.getByText("Drafted by Rubrix from your rubric. Edit before it reaches the student.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "English" }));
    expect(screen.getByRole("button", { name: "English" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("Feedback Nusrat will see")).toHaveValue(q3.feedbackEn);
  });

  it("keeps the teacher's edits to each language", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "English" }));
    const feedback = screen.getByLabelText("Feedback Nusrat will see");
    await user.clear(feedback);
    await user.type(feedback, "Add the unit, newton (N).");
    await user.click(screen.getByRole("button", { name: "বাংলা" }));
    expect(screen.getByLabelText("Feedback Nusrat will see")).toHaveValue(q3.feedbackBn);
    await user.click(screen.getByRole("button", { name: "English" }));
    expect(screen.getByLabelText("Feedback Nusrat will see")).toHaveValue("Add the unit, newton (N).");
  });

  it("explains how Rubrix marked the answer", () => {
    setup();
    expect(screen.getByRole("heading", { name: "How Rubrix marked this answer" })).toBeInTheDocument();
    expect(screen.getByText("94% sure")).toBeInTheDocument();
    expect(screen.getByText("Meaning match 0.86")).toBeInTheDocument();
    expect(screen.getByText("3 of 3")).toBeInTheDocument();
    expect(screen.getByText(/Check one word:/)).toHaveTextContent("Check one word: “ভরবেগের” (71% sure)");
  });

  it("rings the doubtful word on the sheet on request", async () => {
    const { user } = setup();
    const show = screen.getByRole("button", { name: /^Show/ });
    expect(show).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("img", { name: /Rubrix is unsure of this word/ })).not.toBeInTheDocument();
    await user.click(show);
    expect(show).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("img", { name: /Rubrix is unsure of this word/ })).toBeInTheDocument();
    await user.click(show);
    expect(screen.queryByRole("img", { name: /Rubrix is unsure of this word/ })).not.toBeInTheDocument();
  });

  it("names the heading levels in order under the h1", () => {
    setup();
    expect(screen.getByRole("heading", { level: 3, name: "Your rubric, point by point" })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 }).length).toBeGreaterThanOrEqual(3);
  });
});

describe("ReviewScreen: accepting the marks", () => {
  it("approves question 3 and counts it", async () => {
    const { user } = setup();
    expect(screen.getByText("accept and go to Q4")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Accept 3.5 marks" }));

    expect(screen.getByRole("button", { name: "Q3 approved" })).toBeDisabled();
    expect(currentAnswer()).toHaveTextContent("Approved");
    expect(currentAnswer()).not.toHaveTextContent("Reviewing now");
    expect(scriptTotal()).toHaveTextContent("3 of 6 answers approved");
    const segments = within(scriptTotal()).getAllByTestId("approval-segment");
    expect(segments.filter((s) => s.dataset.state === "approved")).toHaveLength(3);
    expect(screen.getByText(/Q3 approved with 3\.5 of 5 marks/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Undo" })).toHaveFocus();
  });

  it("can be undone", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Accept 3.5 marks" }));
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByRole("button", { name: "Accept 3.5 marks" })).toBeEnabled();
    expect(scriptTotal()).toHaveTextContent("2 of 6 answers approved");
    expect(currentAnswer()).toHaveTextContent("Reviewing now");
  });

  it("accepts with Enter when focus is not in a field or on a control", async () => {
    const { user } = setup();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Q3 approved" })).toBeDisabled();
    expect(scriptTotal()).toHaveTextContent("3 of 6 answers approved");
  });

  it("leaves Enter alone while the teacher types feedback", async () => {
    const { user } = setup();
    await user.click(screen.getByLabelText("Feedback Nusrat will see"));
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Accept 3.5 marks" })).toBeEnabled();
    expect(scriptTotal()).toHaveTextContent("2 of 6 answers approved");
  });

  it("leaves Enter to a focused control, and ignores it with a modifier key", async () => {
    const { user } = setup();
    screen.getByRole("button", { name: "Zoom in" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("125%")).toBeInTheDocument();
    (document.activeElement as HTMLElement).blur();
    await user.keyboard("{Shift>}{Enter}{/Shift}");
    expect(screen.getByRole("button", { name: "Accept 3.5 marks" })).toBeEnabled();
    expect(scriptTotal()).toHaveTextContent("2 of 6 answers approved");
  });

  it("reopens the answer when a mark changes after approval", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Accept 3.5 marks" }));
    await user.click(screen.getByRole("button", { name: ADD_HALF_TO_POINT_2 }));
    expect(screen.getByRole("button", { name: "Accept 4 marks" })).toBeEnabled();
    expect(scriptTotal()).toHaveTextContent("2 of 6 answers approved");
    expect(currentAnswer()).toHaveTextContent("Reviewing now");
  });
});
