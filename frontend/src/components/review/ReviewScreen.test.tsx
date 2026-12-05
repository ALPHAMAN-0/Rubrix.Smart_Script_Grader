import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { nusratAnswers, q3 } from "@/data/demo";
import { examQuestion } from "@/data/exam-content";
import { REVIEW_FEEDBACK_KEY } from "@/data/review";
import { writeStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";
import { ReviewScreen } from "./ReviewScreen";

const ADD_HALF_TO_POINT_2 = "Add half a mark to Writes F = ma and the unit of force";

beforeEach(() => localStorage.clear());

function setup(initialQuestion?: number) {
  const user = userEvent.setup();
  const view = render(<ReviewScreen initialQuestion={initialQuestion} />);
  return { user, ...view };
}

const saved = () => JSON.parse(localStorage.getItem(STORE_KEYS.review) ?? "null");
const scriptTotal = () => screen.getByRole("group", { name: "Script total" });
const answers = () => screen.getByRole("list", { name: "Answers" });
const answer = (n: number) => within(answers()).getByRole("button", { name: new RegExp(`^Question ${n}:`) });
const currentAnswer = () => within(answers()).getByRole("button", { current: true });
const sheet = (name: RegExp = /Nusrat Jahan's answer to question 3/) => screen.getByRole("figure", { name });
const page = (n: number) => within(screen.getByRole("group", { name: "Script pages" })).getByRole("button", { name: `Page ${n}` });
const queue = () => screen.getByRole("dialog", { name: "Review queue" });
const selectedScript = () => within(queue()).getByRole("button", { current: true });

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
});

describe("ReviewScreen: review queue", () => {
  it("opens the queue on the next script, which is not part of the demo", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Next script" }));
    expect(within(queue()).getByText("14 scripts waiting · Annual exam, Section B")).toBeInTheDocument();
    const entries = within(within(queue()).getByRole("list", { name: "Scripts waiting" })).getAllByRole("listitem");
    expect(entries).toHaveLength(14);
    expect(entries[0]).toHaveTextContent("Nusrat Jahan");
    expect(entries[0]).toHaveTextContent("Reviewing now");
    expect(selectedScript()).toHaveTextContent("Sadman Sakib");
    expect(selectedScript()).toHaveTextContent("Script 19 · Roll 18");
    expect(selectedScript()).toHaveTextContent(/16\s*\/30/);
    expect(within(queue()).getByText(/Sadman Sakib's pages are not part of this demo/)).toBeInTheDocument();
    // Only Nusrat's handwriting exists: no other script is drawn.
    expect(within(queue()).queryByRole("figure")).not.toBeInTheDocument();
  });

  it("steps through the queue and stops at either end", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Previous script" }));
    expect(selectedScript()).toHaveTextContent("Nusrat Jahan");
    expect(within(queue()).getByText(/first in the queue/)).toBeInTheDocument();
    const previous = within(queue()).getByRole("button", { name: "Previous" });
    const next = within(queue()).getByRole("button", { name: "Next" });
    expect(previous).toBeDisabled();
    await user.click(next);
    await user.click(next);
    expect(selectedScript()).toHaveTextContent("Samia Rahman");
    await user.click(previous);
    expect(selectedScript()).toHaveTextContent("Sadman Sakib");
    await user.click(within(queue()).getByRole("button", { name: /^Ehsan Habib/ }));
    expect(selectedScript()).toHaveTextContent("Ehsan Habib");
    expect(next).toBeDisabled();
  });

  it("shows each script's suggested total and flags", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Next script" }));
    const sadia = within(queue()).getByRole("button", { name: /^Sadia Islam/ });
    expect(sadia).toHaveTextContent(/13\s*\/30/);
    expect(sadia).toHaveTextContent("1 word to check");
    expect(sadia).toHaveTextContent("Below half marks");
    expect(within(queue()).getByRole("button", { name: /^Nusrat Jahan/ })).toHaveTextContent("2 words to check");
    expect(within(queue()).getByRole("button", { name: /^Mitu Akter/ })).toHaveTextContent("Below half marks");
  });

  it("goes back to Nusrat's script and closes", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Next script" }));
    await user.click(within(queue()).getByRole("button", { name: "Back to Nusrat's script" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next script" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows Nusrat's live total in the queue", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: ADD_HALF_TO_POINT_2 }));
    await user.click(screen.getByRole("button", { name: "Next script" }));
    expect(within(queue()).getByRole("button", { name: /^Nusrat Jahan/ })).toHaveTextContent(/22\.5\s*\/30/);
  });
});

describe("ReviewScreen: flagging the script", () => {
  it("asks why, then keeps the flag and its reason", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Flag script" }));
    const dialog = screen.getByRole("dialog", { name: "Flag this script" });
    expect(within(dialog).getByText(/Nusrat Jahan · Roll 17/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Flag script" }));
    expect(within(dialog).getByRole("alert")).toHaveTextContent("Choose why you are flagging this script.");
    await user.click(within(dialog).getByRole("radio", { name: /Blurry page/ }));
    await user.click(within(dialog).getByRole("button", { name: "Flag script" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Flagged" })).toBeInTheDocument();
    expect(screen.getByText("Flagged: Blurry page")).toBeInTheDocument();
    expect(saved()).toMatchObject({ flagged: true, flagReason: "Blurry page" });
  });

  it("takes the teacher's own words for another reason", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Flag script" }));
    const dialog = screen.getByRole("dialog", { name: "Flag this script" });
    expect(within(dialog).queryByLabelText("What is wrong?")).not.toBeInTheDocument();
    await user.click(within(dialog).getByRole("radio", { name: /Other/ }));
    await user.click(within(dialog).getByRole("button", { name: "Flag script" }));
    expect(within(dialog).getByRole("alert")).toHaveTextContent("Say what is wrong.");
    await user.type(within(dialog).getByLabelText("What is wrong?"), "Page 4 was photographed upside down");
    await user.click(within(dialog).getByRole("button", { name: "Flag script" }));
    expect(screen.getByText("Flagged: Page 4 was photographed upside down")).toBeInTheDocument();
    expect(saved()).toMatchObject({ flagged: true, flagReason: "Page 4 was photographed upside down" });
  });

  it("changes the reason or removes the flag", async () => {
    writeStore(STORE_KEYS.review, { marks: {}, approved: [1, 2], flagged: true, flagReason: "Wrong roll number" });
    const { user } = setup();
    expect(screen.getByText("Flagged: Wrong roll number")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Change" }));
    const dialog = screen.getByRole("dialog", { name: "Flag this script" });
    expect(within(dialog).getByRole("radio", { name: /Wrong roll number/ })).toBeChecked();
    await user.click(within(dialog).getByRole("radio", { name: /Needs a second marker/ }));
    await user.click(within(dialog).getByRole("button", { name: "Save flag" }));
    expect(screen.getByText("Flagged: Needs a second marker")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove flag" }));
    expect(screen.queryByText(/^Flagged:/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Flag script" })).toBeInTheDocument();
    expect(saved()).toMatchObject({ flagged: false });
    expect(saved().flagReason).toBeUndefined();
  });

  it("cancels without flagging", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Flag script" }));
    await user.click(screen.getByRole("radio", { name: /Blurry page/ }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Flag script" })).toBeInTheDocument();
    expect(saved()).toBeNull();
  });
});

describe("ReviewScreen: answers navigator", () => {
  it("lists all six answers with their state and marks, question 3 open", () => {
    setup();
    expect(screen.getByRole("heading", { level: 2, name: "Answers" })).toBeInTheDocument();
    expect(screen.getByText("6 questions")).toBeInTheDocument();
    const items = within(answers()).getAllByRole("listitem");
    expect(items).toHaveLength(nusratAnswers.length);
    nusratAnswers.forEach((a, i) => expect(items[i]).toHaveTextContent(a.title));
    expect(answer(1)).toHaveTextContent("Approved");
    expect(answer(1)).toHaveTextContent(/3\s*\/3/);
    expect(answer(4)).toHaveTextContent("Marked by Rubrix");
    expect(answer(5)).toHaveTextContent("Check handwriting");
    expect(currentAnswer()).toBe(answer(3));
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

  it("opens any question with its rubric, its page and its marks", async () => {
    const { user } = setup();
    await user.click(answer(5));
    expect(currentAnswer()).toBe(answer(5));
    expect(answer(5)).toHaveTextContent("Reviewing now");
    expect(answer(3)).toHaveTextContent("Check handwriting");
    expect(screen.getByRole("region", { name: "Question 5 marking" })).toBeInTheDocument();
    expect(sheet(/Nusrat Jahan's answer to question 5, page 3/)).toBeInTheDocument();
    expect(page(3)).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Accept 2.5 marks" })).toBeInTheDocument();
    expect(screen.getByText("accept and go to Q6")).toBeInTheDocument();

    await user.click(answer(6));
    expect(sheet(/answer to question 6, page 4/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Accept 5 marks" })).toBeInTheDocument();
  });

  it("shows question 4 on both of its pages", async () => {
    const { user } = setup();
    await user.click(answer(4));
    expect(sheet(/answer to question 4, page 2/)).toBeInTheDocument();
    await user.click(page(3));
    expect(sheet(/answer to question 4, page 3/)).toBeInTheDocument();
    expect(within(sheet(/answer to question 4, page 3/)).getByText("Δp?")).toBeInTheDocument();
    expect(page(3)).toHaveAttribute("aria-current", "page");
    expect(page(2)).not.toHaveAttribute("aria-current");
  });

  it("shows any page, with every answer on it when the open one is not there", async () => {
    const { user } = setup();
    await user.click(page(1));
    const pageOne = sheet(/Nusrat Jahan's script, page 1/);
    expect(within(pageOne).getByText("v − u?")).toBeInTheDocument();
    await user.click(page(2));
    expect(sheet()).toBeInTheDocument();
  });

  it("opens the question named in the address", () => {
    setup(5);
    expect(currentAnswer()).toBe(answer(5));
    expect(screen.getByRole("region", { name: "Question 5 marking" })).toBeInTheDocument();
    expect(page(3)).toHaveAttribute("aria-current", "page");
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
    expect(within(sheet()).getAllByText("+1")).toHaveLength(2);
    expect(within(sheet()).getByText("4")).toBeInTheDocument();
  });

  it("saves the marks in the browser and reads them back", async () => {
    const { user, unmount } = setup();
    await user.click(screen.getByRole("button", { name: ADD_HALF_TO_POINT_2 }));
    expect(saved().marks[3]).toEqual([2, 1, 1]);
    unmount();
    setup();
    expect(screen.getByRole("button", { name: "Accept 4 marks" })).toBeInTheDocument();
    expect(scriptTotal()).toHaveTextContent(/22\.5\s*\/\s*30/);
  });

  it("changes the marks of any question", async () => {
    const { user } = setup(5);
    await user.click(screen.getByRole("button", { name: "Add half a mark to Gives an example of each type (½ each)" }));
    expect(answer(5)).toHaveTextContent(/3\s*\/5/);
    expect(scriptTotal()).toHaveTextContent(/22\.5\s*\/\s*30/);
    expect(saved().marks[5]).toEqual([1, 1, 1]);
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

  it("lists what the cleanup did to the photo, for the open answer", async () => {
    const { user } = setup();
    for (const step of ["Straightened 3°", "Shadow removed", "Handwriting read · 94% sure", "1 word to check"]) {
      expect(screen.getByText(step)).toBeInTheDocument();
    }
    await user.click(answer(6));
    expect(screen.getByText("Handwriting read · 93% sure")).toBeInTheDocument();
    expect(screen.queryByText("1 word to check")).not.toBeInTheDocument();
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

  it("keeps the teacher's edits for each question and language, in the browser", async () => {
    const { user, unmount } = setup();
    await user.click(screen.getByRole("button", { name: "English" }));
    const feedback = screen.getByLabelText("Feedback Nusrat will see");
    await user.clear(feedback);
    await user.type(feedback, "Add the unit, newton (N).");
    await user.click(screen.getByRole("button", { name: "বাংলা" }));
    expect(screen.getByLabelText("Feedback Nusrat will see")).toHaveValue(q3.feedbackBn);

    await user.click(answer(5));
    expect(screen.getByLabelText("Feedback Nusrat will see")).toHaveValue(examQuestion(5).feedbackBn);
    await user.click(answer(3));
    await user.click(screen.getByRole("button", { name: "English" }));
    expect(screen.getByLabelText("Feedback Nusrat will see")).toHaveValue("Add the unit, newton (N).");
    expect(JSON.parse(localStorage.getItem(REVIEW_FEEDBACK_KEY)!)).toEqual({ 3: { en: "Add the unit, newton (N)." } });

    unmount();
    setup();
    await userEvent.click(screen.getByRole("button", { name: "English" }));
    expect(screen.getByLabelText("Feedback Nusrat will see")).toHaveValue("Add the unit, newton (N).");
  });

  it("puts Rubrix's draft back on request", async () => {
    const { user } = setup();
    expect(screen.queryByRole("button", { name: "Use Rubrix's draft" })).not.toBeInTheDocument();
    await user.type(screen.getByLabelText("Feedback Nusrat will see"), " ভালো।");
    await user.click(screen.getByRole("button", { name: "Use Rubrix's draft" }));
    expect(screen.getByLabelText("Feedback Nusrat will see")).toHaveValue(q3.feedbackBn);
    expect(screen.queryByRole("button", { name: "Use Rubrix's draft" })).not.toBeInTheDocument();
  });

  it("explains how Rubrix marked the open answer", async () => {
    const { user } = setup();
    expect(screen.getByRole("heading", { name: "How Rubrix marked this answer" })).toBeInTheDocument();
    expect(screen.getByText("94% sure")).toBeInTheDocument();
    expect(screen.getByText("Meaning match 0.86")).toBeInTheDocument();
    expect(screen.getByText("3 of 3")).toBeInTheDocument();
    expect(screen.getByText(/Check one word:/)).toHaveTextContent("Check one word: “ভরবেগের” (71% sure)");

    await user.click(answer(6));
    expect(screen.getByText("93% sure")).toBeInTheDocument();
    expect(screen.getByText("Meaning match 0.80")).toBeInTheDocument();
    expect(screen.getByText("5 of 5")).toBeInTheDocument();
    expect(screen.queryByText(/Check one word:/)).not.toBeInTheDocument();
  });

  it("rings the doubtful word on the sheet on request", async () => {
    const { user } = setup();
    const show = screen.getByRole("button", { name: /^Show/ });
    expect(show).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("img", { name: /Rubrix is unsure of this word/ })).not.toBeInTheDocument();
    await user.click(show);
    expect(show).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("img", { name: "Rubrix is unsure of this word: ভরবেগের" })).toBeInTheDocument();
    await user.click(show);
    expect(screen.queryByRole("img", { name: /Rubrix is unsure of this word/ })).not.toBeInTheDocument();
  });

  it("shows question 5's doubtful word on page 3, from any page", async () => {
    const { user } = setup(5);
    expect(screen.getByText(/Check one word:/)).toHaveTextContent("Check one word: “পিছলানো” (64% sure)");
    await user.click(page(1));
    await user.click(screen.getByRole("button", { name: /^Show/ }));
    expect(page(3)).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("img", { name: "Rubrix is unsure of this word: পিছলানো" })).toBeInTheDocument();
    await user.click(page(2));
    expect(screen.queryByRole("img", { name: /Rubrix is unsure of this word/ })).not.toBeInTheDocument();
  });

  it("names the heading levels in order under the h1", () => {
    setup();
    expect(screen.getByRole("heading", { level: 3, name: "Your rubric, point by point" })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 }).length).toBeGreaterThanOrEqual(3);
  });
});

describe("ReviewScreen: accepting the marks", () => {
  it("approves the open question, saves it and opens the next one", async () => {
    const { user } = setup();
    expect(screen.getByText("accept and go to Q4")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Accept 3.5 marks" }));

    expect(answer(3)).toHaveTextContent("Approved");
    expect(currentAnswer()).toBe(answer(4));
    expect(answer(4)).toHaveTextContent("Reviewing now");
    expect(scriptTotal()).toHaveTextContent("3 of 6 answers approved");
    const segments = within(scriptTotal()).getAllByTestId("approval-segment");
    expect(segments.filter((s) => s.dataset.state === "approved")).toHaveLength(3);
    expect(screen.getByText("Q3 approved with 3.5 of 5 marks. Q4 is open.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Accept 5 marks" })).toHaveFocus();
    expect(saved().approved).toEqual([1, 2, 3]);
  });

  it("undoes the last approval and reopens that question", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Accept 3.5 marks" }));
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(currentAnswer()).toBe(answer(3));
    expect(screen.getByRole("button", { name: "Accept 3.5 marks" })).toBeEnabled();
    expect(scriptTotal()).toHaveTextContent("2 of 6 answers approved");
    expect(answer(3)).toHaveTextContent("Reviewing now");
    expect(screen.getByText("Approval undone. Q3 is back in review.")).toBeInTheDocument();
  });

  it("shows an approved question as approved, and reopens it with Undo", async () => {
    const { user } = setup();
    await user.click(answer(1));
    expect(screen.getByRole("button", { name: "Q1 approved" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByRole("button", { name: "Accept 3 marks" })).toBeEnabled();
    expect(answer(1)).toHaveTextContent("Reviewing now");
    expect(saved().approved).toEqual([2]);
  });

  it("accepts with Enter when focus is not in a field or on a control", async () => {
    const { user } = setup();
    await user.keyboard("{Enter}");
    expect(answer(3)).toHaveTextContent("Approved");
    expect(currentAnswer()).toBe(answer(4));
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

  it("does nothing on Enter while the open question is already approved", async () => {
    const { user } = setup(1);
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Q1 approved" })).toBeDisabled();
    expect(scriptTotal()).toHaveTextContent("2 of 6 answers approved");
  });

  it("reopens an approved answer when one of its marks changes", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Accept 3.5 marks" }));
    await user.click(answer(3));
    expect(screen.getByRole("button", { name: "Q3 approved" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: ADD_HALF_TO_POINT_2 }));
    expect(screen.getByRole("button", { name: "Accept 4 marks" })).toBeEnabled();
    expect(screen.getByText("Marks changed. Q3 is back in review.")).toBeInTheDocument();
    expect(scriptTotal()).toHaveTextContent("2 of 6 answers approved");
    expect(currentAnswer()).toHaveTextContent("Reviewing now");
  });

  it("approves the whole script after the sixth answer and offers the next script", async () => {
    const { user } = setup();
    for (const marks of ["3.5", "5", "2.5", "5"]) {
      await user.click(screen.getByRole("button", { name: `Accept ${marks} marks` }));
    }
    expect(screen.getByText("Script approved: 22 / 30")).toBeInTheDocument();
    expect(scriptTotal()).toHaveTextContent("6 of 6 answers approved");
    expect(screen.getByText("27 approved")).toBeInTheDocument();
    expect(saved().approved).toEqual([1, 2, 3, 4, 5, 6]);
    const next = screen.getByRole("button", { name: "Open next script" });
    expect(next).toHaveFocus();
    await user.click(next);
    expect(selectedScript()).toHaveTextContent("Sadman Sakib");
    expect(within(queue()).getByRole("button", { name: /^Nusrat Jahan/ })).toHaveTextContent("Approved");
  });

  it("shows the live total once approved, and Undo reopens the last answer", async () => {
    writeStore(STORE_KEYS.review, { marks: { 6: [2, 1, 1, 1, 1] }, approved: [1, 2, 3, 4, 5], flagged: false });
    const { user } = setup(6);
    await user.click(screen.getByRole("button", { name: "Accept 6 marks" }));
    expect(screen.getByText("Script approved: 23 / 30")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByRole("button", { name: "Accept 6 marks" })).toBeEnabled();
    expect(saved().approved).toEqual([1, 2, 3, 4, 5]);
  });

  it("follows changes saved by another tab", () => {
    setup();
    act(() => writeStore(STORE_KEYS.review, { marks: {}, approved: [1, 2, 3], flagged: false }));
    expect(answer(3)).toHaveTextContent("Approved");
    expect(screen.getByRole("button", { name: "Q3 approved" })).toBeDisabled();
  });
});
