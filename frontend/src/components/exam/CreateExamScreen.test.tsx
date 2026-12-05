import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { q3, q3Rubric } from "@/data/demo";
import { markingRules, SAMPLE_EXAM, tryAnswer } from "@/data/exam";
import { examQuestion, examQuestions } from "@/data/exam-content";
import { STORE_KEYS } from "@/lib/store-keys";
import { CreateExamScreen } from "./CreateExamScreen";

const nav = vi.hoisted(() => ({ search: "" }));

vi.mock("next/navigation", () => ({
  usePathname: () => "/teacher/exams/new/",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(nav.search),
}));

beforeEach(() => {
  localStorage.clear();
  nav.search = "";
});

const point2 = q3Rubric[1].title;
const list = () => screen.getByRole("list", { name: "Questions" });
const items = () => within(list()).getAllByRole("button");
const openItem = () => items().find((b) => b.getAttribute("aria-current") === "true");
const saved = () => JSON.parse(localStorage.getItem(STORE_KEYS.exam) ?? "null");
const tryBox = () => screen.getByRole("textbox", { name: "Try your rubric before the exam" });
const score = () => screen.getByText("Would get").parentElement;

describe("CreateExamScreen: header and steps", () => {
  it("names the exam in the only h1, with the breadcrumb and save note", () => {
    render(<CreateExamScreen />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Annual exam · Physics, Class 9$/);
    const crumbs = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(crumbs).getByRole("link", { name: "Exams & rubrics" })).toHaveAttribute("href", "/teacher/exams/");
    expect(within(crumbs).getByText("New exam")).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("Saved 2 min ago")).toBeInTheDocument();
  });

  it("links to the student preview and to the upload step", () => {
    render(<CreateExamScreen />);
    expect(screen.getByRole("link", { name: "Preview as student" })).toHaveAttribute("href", "/student/");
    expect(screen.getByRole("link", { name: "Next: upload scripts" })).toHaveAttribute("href", "/teacher/upload/");
  });

  it("makes every setup step a link, with questions & rubric as the current one", () => {
    render(<CreateExamScreen />);
    const steps = within(screen.getByRole("navigation", { name: "Exam setup steps" })).getAllByRole("link");
    expect(steps.map((s) => s.getAttribute("href"))).toEqual([
      "/teacher/exams/new/details/",
      "/teacher/exams/new/",
      "/teacher/upload/",
      "/teacher/exams/release/",
    ]);
    expect(steps[0]).toHaveAccessibleName(/^Done:\s?Exam details$/);
    expect(steps[1]).toHaveAccessibleName("Questions & rubric");
    expect(steps[2]).toHaveAccessibleName("Upload scripts");
    expect(steps[3]).toHaveAccessibleName("Review & release");
    expect(steps[1]).toHaveAttribute("aria-current", "step");
    expect(steps[0]).not.toHaveAttribute("aria-current");
  });
});

describe("CreateExamScreen: question list", () => {
  it("lists Q1 to Q6 with their titles and marks, question 3 open", () => {
    render(<CreateExamScreen />);
    expect(items()).toHaveLength(6);
    examQuestions.forEach((q, i) => {
      expect(items()[i]).toHaveTextContent(`Q${q.number}`);
      expect(items()[i]).toHaveTextContent(q.title);
      expect(items()[i]).toHaveTextContent(`${q.marks} marks`);
    });
    expect(openItem()).toBe(items()[2]);
    expect(screen.getByText("30 of 30 marks set")).toHaveAttribute("data-tone", "ok");
  });

  it("opens any question in the editor", async () => {
    render(<CreateExamScreen />);
    await userEvent.click(items()[4]);
    const q5 = examQuestion(5);
    expect(screen.getByRole("heading", { level: 2, name: "Question 5" })).toBeInTheDocument();
    expect(screen.getByText("Topic: Friction")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Title" })).toHaveValue(q5.title);
    expect(screen.getByRole("textbox", { name: "Question" })).toHaveValue(q5.questionBn);
    expect(screen.getByRole("textbox", { name: "Model answer" })).toHaveValue(q5.modelAnswerBn);
    expect(screen.getByRole("spinbutton", { name: "Marks" })).toHaveValue(5);
    for (const p of q5.rubric) expect(screen.getByText(p.title)).toBeInTheDocument();
    expect(openItem()).toBe(items()[4]);
    expect(tryBox()).toHaveValue("");
    // The address keeps the open question, so a reload comes back to it.
    expect(window.location.search).toBe("?q=5");
  });

  it("opens the question named in ?q=N", () => {
    nav.search = "q=2";
    render(<CreateExamScreen />);
    expect(screen.getByRole("heading", { level: 2, name: "Question 2" })).toBeInTheDocument();
    expect(openItem()).toBe(items()[1]);
  });

  it("ignores a ?q= that is not on the paper", () => {
    nav.search = "q=9";
    render(<CreateExamScreen />);
    expect(screen.getByRole("heading", { level: 2, name: "Question 3" })).toBeInTheDocument();
  });

  it("adds a blank question that can be written and removed", async () => {
    render(<CreateExamScreen />);
    await userEvent.click(screen.getByRole("button", { name: "Add question" }));

    expect(items()).toHaveLength(7);
    expect(openItem()).toHaveTextContent("Q7");
    expect(openItem()).toHaveTextContent("Untitled question");
    expect(screen.getByRole("heading", { level: 2, name: "Question 7" })).toBeInTheDocument();
    expect(screen.getByText("New question")).toBeInTheDocument();
    expect(screen.getByText("31 of 30 marks set")).toHaveAttribute("data-tone", "warn");
    expect(screen.getByText("1 of 1 marks split")).toHaveAttribute("data-tone", "ok");

    await userEvent.type(screen.getByRole("textbox", { name: "Title" }), "Pressure");
    expect(openItem()).toHaveTextContent("Pressure");
    await userEvent.type(screen.getByRole("textbox", { name: "Question" }), "চাপ কাকে বলে?");
    await userEvent.type(screen.getByRole("textbox", { name: "Model answer" }), "একক ক্ষেত্রফলে প্রযুক্ত বল");
    await userEvent.type(screen.getByRole("textbox", { name: "What earns the marks, point 1" }), "Defines pressure");
    await userEvent.type(screen.getByRole("textbox", { name: "Also accept these words, point 1" }), "ক্ষেত্রফল, area");
    await userEvent.type(tryBox(), "বল ভাগ ক্ষেত্রফল");
    expect(score()).toHaveTextContent(/^Would get\s*1\s*\/ 1$/);

    const draft = saved();
    expect(draft.questions[6]).toMatchObject({ title: "Pressure", question: "চাপ কাকে বলে?" });
    expect(draft.questions[6].points[0]).toMatchObject({ title: "Defines pressure", words: "ক্ষেত্রফল, area" });

    await userEvent.click(screen.getByRole("button", { name: "Remove question 7" }));
    expect(items()).toHaveLength(6);
    expect(screen.getByText("Question 7 removed.")).toBeInTheDocument();
    expect(screen.getByText("30 of 30 marks set")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(items()).toHaveLength(7);
    expect(openItem()).toHaveTextContent("Pressure");
  });

  it("moves the open question up and down", async () => {
    render(<CreateExamScreen />);
    await userEvent.click(screen.getByRole("button", { name: "Move question 3 up" }));
    expect(items()[1]).toHaveTextContent("Newton's second law");
    expect(items()[1]).toHaveTextContent("Q2");
    expect(items()[2]).toHaveTextContent("Acceleration from a graph");
    expect(openItem()).toBe(items()[1]);
    expect(screen.getByRole("heading", { level: 2, name: "Question 2" })).toBeInTheDocument();
    expect(saved().questions.map((q: { id: string }) => q.id).slice(0, 3)).toEqual(["q1", "q3", "q2"]);

    await userEvent.click(screen.getByRole("button", { name: "Move question 2 down" }));
    expect(items()[2]).toHaveTextContent("Newton's second law");
  });

  it("cannot move the first question up or the last one down", async () => {
    render(<CreateExamScreen />);
    await userEvent.click(items()[0]);
    expect(screen.getByRole("button", { name: "Move question 1 up" })).toBeDisabled();
    await userEvent.click(items()[5]);
    expect(screen.getByRole("button", { name: "Move question 6 down" })).toBeDisabled();
  });
});

describe("CreateExamScreen: saving", () => {
  it("keeps every change in this browser across reloads", async () => {
    const { unmount } = render(<CreateExamScreen />);
    const title = screen.getByRole("textbox", { name: "Title" });
    await userEvent.clear(title);
    await userEvent.type(title, "Second law");
    expect(saved().questions[2].title).toBe("Second law");
    expect(screen.getByText(/^Saved at \d\d:\d\d$/)).toBeInTheDocument();
    unmount();

    render(<CreateExamScreen />);
    expect(screen.getByRole("textbox", { name: "Title" })).toHaveValue("Second law");
    expect(items()[2]).toHaveTextContent("Second law");
  });

  it("opens the sample exam when the saved one cannot be read", () => {
    localStorage.setItem(STORE_KEYS.exam, JSON.stringify({ version: 99 }));
    render(<CreateExamScreen />);
    expect(items()).toHaveLength(6);
    expect(screen.queryByRole("button", { name: "Discard changes" })).not.toBeInTheDocument();
  });

  it("discards every change after asking, and can keep editing instead", async () => {
    render(<CreateExamScreen />);
    expect(screen.queryByRole("button", { name: "Discard changes" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Add question" }));

    await userEvent.click(screen.getByRole("button", { name: "Discard changes" }));
    const confirm = screen.getByRole("group", { name: "Discard every change?" });
    expect(confirm).toHaveTextContent("The sample exam comes back: 6 questions, 30 marks.");
    await userEvent.click(within(confirm).getByRole("button", { name: "Keep editing" }));
    expect(screen.queryByRole("group", { name: "Discard every change?" })).not.toBeInTheDocument();
    expect(items()).toHaveLength(7);

    await userEvent.click(screen.getByRole("button", { name: "Discard changes" }));
    await userEvent.click(within(screen.getByRole("group", { name: "Discard every change?" })).getByRole("button", { name: "Discard changes" }));
    expect(items()).toHaveLength(6);
    expect(openItem()).toBe(items()[2]);
    expect(localStorage.getItem(STORE_KEYS.exam)).toBeNull();
    expect(screen.getByText("Saved 2 min ago")).toBeInTheDocument();
    expect(window.location.search).toBe("");
  });

  it("follows changes saved in another tab", () => {
    render(<CreateExamScreen />);
    const renamed = { ...SAMPLE_EXAM, details: { ...SAMPLE_EXAM.details, name: "Half-yearly exam" } };
    act(() => {
      localStorage.setItem(STORE_KEYS.exam, JSON.stringify(renamed));
      window.dispatchEvent(new StorageEvent("storage", { key: STORE_KEYS.exam }));
    });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Half-yearly exam · Physics, Class 9");
  });
});

describe("CreateExamScreen: question 3 editor", () => {
  it("shows the topic, the marks and the answer language", () => {
    render(<CreateExamScreen />);
    expect(screen.getByRole("heading", { level: 2, name: "Question 3" })).toBeInTheDocument();
    expect(screen.getByText(`Topic: ${q3.topicLong}`)).toBeInTheDocument();
    expect(screen.getByRole("spinbutton", { name: "Marks" })).toHaveValue(5);
    const language = screen.getByRole("combobox", { name: "Students may answer in" });
    expect(language).toHaveValue("Bangla or English");
    expect(within(language).getAllByRole("option").map((o) => o.textContent)).toEqual(["Bangla or English", "Bangla only", "English only"]);
  });

  it("ties the answer language to the both-languages switch", async () => {
    render(<CreateExamScreen />);
    const language = screen.getByRole("combobox", { name: "Students may answer in" });
    const both = screen.getByRole("switch", { name: "Accept answers in Bangla or English" });
    await userEvent.selectOptions(language, "English only");
    expect(language).toHaveValue("English only");
    expect(both).toHaveAttribute("aria-checked", "false");
    await userEvent.click(both);
    expect(language).toHaveValue("Bangla or English");
    await userEvent.click(both);
    expect(language).toHaveValue("Bangla only");
    expect(saved().questions[2].language).toBe("Bangla only");
  });

  it("has editable question and model answer fields with their helper texts", async () => {
    render(<CreateExamScreen />);
    const question = screen.getByRole("textbox", { name: "Question" });
    expect(question).toHaveValue(q3.questionBn);
    expect(question).toHaveAccessibleDescription("Shown to students exactly as written");
    expect(question).toHaveAttribute("lang", "bn");

    const model = screen.getByRole("textbox", { name: "Model answer" });
    expect(model).toHaveValue(q3.modelAnswerBn);
    expect(model).toHaveAccessibleDescription("Rubrix compares meaning, not exact wording");
    await userEvent.clear(model);
    await userEvent.type(model, "F = ma");
    expect(model).toHaveValue("F = ma");
    expect(saved().questions[2].modelAnswer).toBe("F = ma");
  });

  it("checks the split against the question's marks", async () => {
    render(<CreateExamScreen />);
    const marks = screen.getByRole("spinbutton", { name: "Marks" });
    await userEvent.clear(marks);
    await userEvent.type(marks, "6");
    expect(screen.getByText("5 of 6 marks split")).toHaveAttribute("data-tone", "warn");
    expect(screen.getByText("31 of 30 marks set")).toHaveAttribute("data-tone", "warn");
    expect(items()[2]).toHaveTextContent("6 marks");
  });

  it("keeps the last good mark when the field is cleared or out of range", async () => {
    render(<CreateExamScreen />);
    const marks = screen.getByRole("spinbutton", { name: "Marks" });
    await userEvent.clear(marks);
    expect(screen.getByText("5 of 5 marks split")).toBeInTheDocument();
    fireEvent.blur(marks);
    expect(marks).toHaveValue(5);
    await userEvent.clear(marks);
    await userEvent.type(marks, "0");
    expect(marks).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("5 of 5 marks split")).toBeInTheDocument();
  });
});

describe("CreateExamScreen: rubric points", () => {
  it("lists the rubric points with their accepted words", () => {
    render(<CreateExamScreen />);
    for (const point of q3Rubric) expect(screen.getByText(point.title)).toBeInTheDocument();
    expect(screen.getByText("ভরবেগের পরিবর্তনের হার")).toBeInTheDocument();
    expect(screen.getByText("F = ma")).toBeInTheDocument();
    expect(screen.getByText("নিউটন (N)")).toBeInTheDocument();
    expect(screen.getByText("ত্বরণ")).toBeInTheDocument();
    expect(screen.getByText("acceleration")).toBeInTheDocument();
    expect(screen.queryByText("proportional")).not.toBeInTheDocument();
    expect(screen.getAllByText("Needs every word")).toHaveLength(1);
  });

  it("opens the hidden words from the +N chip", async () => {
    render(<CreateExamScreen />);
    const more = screen.getByRole("button", { name: "+2 more words" });
    expect(more).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(more);
    expect(screen.getByText("rate of change of momentum")).toBeInTheDocument();
    expect(screen.getByText("proportional")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fewer words" })).toHaveAttribute("aria-expanded", "true");
  });

  it("splits the question's marks across the points, live", async () => {
    render(<CreateExamScreen />);
    expect(screen.getByText("5 of 5 marks split")).toHaveAttribute("data-tone", "ok");
    await userEvent.click(screen.getByRole("button", { name: `Take a mark off ${point2}` }));
    expect(screen.getByText("4 of 5 marks split")).toHaveAttribute("data-tone", "warn");
    expect(score()).toHaveTextContent(/^Would get\s*2\s*\/ 4$/);
    await userEvent.click(screen.getByRole("button", { name: `Add a mark to ${point2}` }));
    expect(screen.getByText("5 of 5 marks split")).toHaveAttribute("data-tone", "ok");
  });

  it("edits a point's wording, words and rule in place", async () => {
    render(<CreateExamScreen />);
    await userEvent.click(screen.getByRole("button", { name: "Edit point 2" }));
    const what = screen.getByRole("textbox", { name: "What earns the marks, point 2" });
    expect(what).toHaveValue(point2);
    const words = screen.getByRole("textbox", { name: "Also accept these words, point 2" });
    expect(words).toHaveValue("F = ma, নিউটন (N)");
    const all = screen.getByRole("checkbox", { name: /Needs every word/ });
    expect(all).toBeChecked();

    await userEvent.type(words, ", বল");
    expect(score()).toHaveTextContent(/^Would get\s*2\.5\s*\/ 5$/);
    await userEvent.click(all);
    expect(score()).toHaveTextContent(/^Would get\s*3\s*\/ 5$/);

    await userEvent.clear(what);
    await userEvent.type(what, "Writes F = ma");
    await userEvent.click(screen.getByRole("button", { name: "Done editing point 2" }));
    expect(screen.getByText("Writes F = ma")).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "What earns the marks, point 2" })).not.toBeInTheDocument();
    expect(saved().questions[2].points[1]).toMatchObject({ title: "Writes F = ma", words: "F = ma, নিউটন (N), বল", needsAll: false });
  });

  it("adds an empty, editable rubric point and can remove it", async () => {
    render(<CreateExamScreen />);
    await userEvent.click(screen.getByRole("button", { name: "Add rubric point" }));

    const what = screen.getByRole("textbox", { name: "What earns the marks, point 4" });
    expect(what).toHaveValue("");
    expect(what).toHaveFocus();
    await userEvent.type(what, "Names the unit of force");
    await userEvent.type(screen.getByRole("textbox", { name: "Also accept these words, point 4" }), "newton");
    expect(screen.getByText("5 of 5 marks split")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Add a mark to rubric point 4" }));
    expect(screen.getByText("6 of 5 marks split")).toHaveAttribute("data-tone", "warn");

    await userEvent.click(screen.getByRole("button", { name: "Remove rubric point 4" }));
    expect(screen.queryByRole("textbox", { name: "What earns the marks, point 4" })).not.toBeInTheDocument();
    expect(screen.getByText("5 of 5 marks split")).toBeInTheDocument();
  });

  it("names a point with no wording yet", async () => {
    render(<CreateExamScreen />);
    await userEvent.click(screen.getByRole("button", { name: "Add rubric point" }));
    await userEvent.click(screen.getByRole("button", { name: "Done editing point 4" }));
    expect(screen.getByText("No wording yet")).toBeInTheDocument();
    expect(screen.getByText("No words yet")).toBeInTheDocument();
  });
});

describe("CreateExamScreen: marking rules", () => {
  it("has a switch per rule, in the design's on and off states, and saves them", async () => {
    render(<CreateExamScreen />);
    for (const rule of markingRules) {
      expect(screen.getByRole("switch", { name: rule.label })).toHaveAttribute("aria-checked", String(rule.on));
    }
    const flag = screen.getByRole("switch", { name: "Flag very short answers that get full marks" });
    await userEvent.click(flag);
    expect(flag).toHaveAttribute("aria-checked", "true");
    const half = screen.getByRole("switch", { name: "Allow half marks" });
    await userEvent.click(half);
    expect(half).toHaveAttribute("aria-checked", "false");
    const spelling = screen.getByRole("switch", { name: "Don't take marks off for spelling" });
    await userEvent.click(spelling);
    expect(saved().questions[2].rules).toEqual({ halfMarks: false, spelling: false, flagShort: true });
  });

  it("shows the review threshold as the slider moves", () => {
    render(<CreateExamScreen />);
    const slider = screen.getByRole("slider", { name: "Send to me when Rubrix is less sure than" });
    expect(slider).toHaveValue("80");
    expect(slider).toHaveAttribute("aria-valuetext", "80%");
    fireEvent.change(slider, { target: { value: "65" } });
    expect(screen.getByText("65%")).toBeInTheDocument();
    expect(slider).toHaveAttribute("aria-valuetext", "65%");
    expect(saved().questions[2].threshold).toBe(65);
  });
});

describe("CreateExamScreen: try your rubric", () => {
  it("marks the sample answer point by point, as the design shows", () => {
    render(<CreateExamScreen />);
    expect(tryBox()).toHaveValue(tryAnswer);
    expect(score()).toHaveTextContent(/^Would get\s*2\.5\s*\/ 5$/);
    const points = within(screen.getByRole("list", { name: "Marks for each rubric point" })).getAllByRole("listitem");
    expect(points.map((p) => p.textContent)).toEqual([
      expect.stringMatching(/Point 1: 2$/),
      expect.stringMatching(/Point 2: 0.5$/),
      expect.stringMatching(/Point 3: 0$/),
    ]);
    expect(screen.getByText("No নিউটন (N) and none of ত্বরণ or acceleration, so points 2 and 3 lose marks.")).toBeInTheDocument();
  });

  it("marks whatever the teacher types, live", async () => {
    render(<CreateExamScreen />);
    await userEvent.type(tryBox(), " বলের একক নিউটন। খালি গাড়ির ত্বরণ বেশি হয়।");
    expect(score()).toHaveTextContent(/^Would get\s*5\s*\/ 5$/);
    expect(screen.getByText("Every point found what it looks for, so no marks are lost.")).toBeInTheDocument();
    expect(saved().questions[2].tryAnswer).toContain("খালি গাড়ির");
    await userEvent.clear(tryBox());
    expect(score()).toHaveTextContent(/^Would get\s*0\s*\/ 5$/);
    expect(screen.getByText("Type an answer to see how Rubrix would mark it.")).toBeInTheDocument();
  });

  it("follows the marking rules", async () => {
    render(<CreateExamScreen />);
    await userEvent.click(screen.getByRole("switch", { name: "Allow half marks" }));
    expect(score()).toHaveTextContent(/^Would get\s*2\s*\/ 5$/);

    await userEvent.click(screen.getByRole("switch", { name: "Flag very short answers that get full marks" }));
    await userEvent.clear(tryBox());
    await userEvent.type(tryBox(), "ভরবেগের পরিবর্তনের হার, F = ma, নিউটন, ত্বরণ");
    expect(score()).toHaveTextContent(/^Would get\s*5\s*\/ 5$/);
    expect(screen.getByText(/Very short for full marks/)).toBeInTheDocument();
  });

  it("takes a photo of an answer and keeps it on the device", async () => {
    render(<CreateExamScreen />);
    const input = screen.getByLabelText("Photograph an answer");
    expect(input).toHaveAttribute("type", "file");
    expect(input).toHaveAttribute("capture", "environment");
    expect(input).toHaveAttribute("accept", "image/*");
    await userEvent.upload(input, new File(["x"], "answer-q3.jpg", { type: "image/jpeg" }));
    expect(screen.getByText(/answer-q3\.jpg/)).toBeInTheDocument();
    expect(screen.getByText(/stays on this device/i)).toBeInTheDocument();
  });
});
