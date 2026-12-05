import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { nusratAnswers, q3, q3Rubric } from "@/data/demo";
import { markingRules, tryAnswer } from "@/data/exam";
import { CreateExamScreen } from "./CreateExamScreen";

const point2 = q3Rubric[1].title;

describe("CreateExamScreen: header and steps", () => {
  it("names the exam in the only h1, with the crumb and save note", () => {
    render(<CreateExamScreen />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Annual exam · Physics, Class 9$/);
    expect(screen.getByText("Exams & rubrics / New exam")).toBeInTheDocument();
    expect(screen.getByText("Saved 2 min ago")).toBeInTheDocument();
  });

  it("links to the student preview and to the upload step", () => {
    render(<CreateExamScreen />);
    expect(screen.getByRole("link", { name: "Preview as student" })).toHaveAttribute("href", "/student/");
    expect(screen.getByRole("link", { name: "Next: upload scripts" })).toHaveAttribute("href", "/teacher/upload/");
  });

  it("shows the four setup steps with questions & rubric as the current one", () => {
    render(<CreateExamScreen />);
    const steps = within(screen.getByRole("navigation", { name: "Exam setup steps" })).getAllByRole("listitem");
    expect(steps.map((s) => s.textContent)).toEqual([
      expect.stringContaining("Exam details"),
      expect.stringContaining("Questions & rubric"),
      expect.stringContaining("Upload scripts"),
      expect.stringContaining("Review & release"),
    ]);
    expect(steps[1]).toHaveAttribute("aria-current", "step");
    expect(steps[0]).toHaveTextContent("Done:");
    expect(steps[0]).not.toHaveAttribute("aria-current");
  });
});

describe("CreateExamScreen: question list", () => {
  it("lists Q1 to Q6 with their titles and marks, question 3 current", () => {
    render(<CreateExamScreen />);
    const list = screen.getByRole("list", { name: "Questions" });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(nusratAnswers.length);
    nusratAnswers.forEach((answer, i) => {
      expect(items[i]).toHaveTextContent(`Q${answer.number}`);
      expect(items[i]).toHaveTextContent(answer.title);
      expect(items[i]).toHaveTextContent(`${answer.max} marks`);
    });
    expect(items[2]).toHaveAttribute("aria-current", "true");
  });

  it("adds up the marks set across the exam", () => {
    render(<CreateExamScreen />);
    expect(screen.getByText("30 of 30 marks set")).toHaveAttribute("data-tone", "ok");
  });

  it("answers Add question honestly with a short note", async () => {
    render(<CreateExamScreen />);
    await userEvent.click(screen.getByRole("button", { name: "Add question" }));
    expect(screen.getByText(/only question 3 has a rubric/i)).toBeInTheDocument();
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
    expect(
      within(language)
        .getAllByRole("option")
        .map((o) => o.textContent),
    ).toEqual(["Bangla or English", "Bangla only", "English only"]);
  });

  it("lets the teacher choose the answer language", async () => {
    render(<CreateExamScreen />);
    const language = screen.getByRole("combobox", { name: "Students may answer in" });
    await userEvent.selectOptions(language, "English only");
    expect(language).toHaveValue("English only");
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
    // The first point has three words: the first one shows, the other two hide behind "+2".
    expect(screen.queryByText("proportional")).not.toBeInTheDocument();
  });

  it("opens the hidden words from the +N chip", async () => {
    render(<CreateExamScreen />);
    const more = screen.getByRole("button", { name: "+2 more words" });
    expect(more).toHaveTextContent("+2");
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
    expect(screen.queryByText("5 of 5 marks split")).not.toBeInTheDocument();
    expect(screen.getByText("4 of 5 marks split")).toHaveAttribute("data-tone", "warn");

    await userEvent.click(screen.getByRole("button", { name: `Add a mark to ${point2}` }));
    expect(screen.getByText("5 of 5 marks split")).toHaveAttribute("data-tone", "ok");
  });

  it("checks the split against the question's marks", async () => {
    render(<CreateExamScreen />);
    const marks = screen.getByRole("spinbutton", { name: "Marks" });
    await userEvent.clear(marks);
    await userEvent.type(marks, "6");
    expect(screen.getByText("5 of 6 marks split")).toHaveAttribute("data-tone", "warn");
    expect(screen.getByText("31 of 30 marks set")).toHaveAttribute("data-tone", "warn");
    expect(within(screen.getByRole("list", { name: "Questions" })).getAllByRole("listitem")[2]).toHaveTextContent("6 marks");
  });

  it("keeps the last good mark when the field is cleared", async () => {
    render(<CreateExamScreen />);
    const marks = screen.getByRole("spinbutton", { name: "Marks" });
    await userEvent.clear(marks);
    expect(screen.getByText("5 of 5 marks split")).toBeInTheDocument();
    fireEvent.blur(marks);
    expect(marks).toHaveValue(5);
  });

  it("adds an empty, editable rubric point and can remove it", async () => {
    render(<CreateExamScreen />);
    await userEvent.click(screen.getByRole("button", { name: "Add rubric point" }));

    const what = screen.getByRole("textbox", { name: "What earns the marks, point 4" });
    expect(what).toHaveValue("");
    expect(what).toHaveFocus();
    await userEvent.type(what, "Names the unit of force");
    expect(what).toHaveValue("Names the unit of force");

    const words = screen.getByRole("textbox", { name: "Also accept these words, point 4" });
    await userEvent.type(words, "newton");
    expect(words).toHaveValue("newton");

    expect(screen.getByText("5 of 5 marks split")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Add a mark to rubric point 4" }));
    expect(screen.getByText("6 of 5 marks split")).toHaveAttribute("data-tone", "warn");

    await userEvent.click(screen.getByRole("button", { name: "Remove rubric point 4" }));
    expect(screen.queryByRole("textbox", { name: "What earns the marks, point 4" })).not.toBeInTheDocument();
    expect(screen.getByText("5 of 5 marks split")).toBeInTheDocument();
  });
});

describe("CreateExamScreen: marking rules", () => {
  it("has a switch per rule, in the design's on and off states", async () => {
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
  });

  it("shows the review threshold as the slider moves", () => {
    render(<CreateExamScreen />);
    const slider = screen.getByRole("slider", { name: "Send to me when Rubrix is less sure than" });
    expect(slider).toHaveValue("80");
    expect(slider).toHaveAttribute("aria-valuetext", "80%");
    expect(screen.getByText("80%")).toBeInTheDocument();
    fireEvent.change(slider, { target: { value: "65" } });
    expect(screen.getByText("65%")).toBeInTheDocument();
    expect(slider).toHaveAttribute("aria-valuetext", "65%");
  });
});

describe("CreateExamScreen: try your rubric", () => {
  it("marks the sample answer point by point", () => {
    render(<CreateExamScreen />);
    expect(screen.getByRole("textbox", { name: "Try your rubric before the exam" })).toHaveValue(tryAnswer.answerBn);
    expect(screen.getByText("Would get").parentElement).toHaveTextContent(/^Would get\s*2\.5\s*\/ 5$/);
    const points = within(screen.getByRole("list", { name: "Marks for each rubric point" })).getAllByRole("listitem");
    expect(points.map((p) => p.textContent)).toEqual([
      expect.stringMatching(/Point 1: 2$/),
      expect.stringMatching(/Point 2: 0.5$/),
      expect.stringMatching(/Point 3: 0$/),
    ]);
    expect(screen.getByText(tryAnswer.reason)).toBeInTheDocument();
  });

  it("says the demo only marks the sample once the answer is edited", async () => {
    render(<CreateExamScreen />);
    const sample = screen.getByRole("textbox", { name: "Try your rubric before the exam" });
    await userEvent.type(sample, " বল");
    expect(screen.getByText(/marks only the sample answer/i)).toBeInTheDocument();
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
