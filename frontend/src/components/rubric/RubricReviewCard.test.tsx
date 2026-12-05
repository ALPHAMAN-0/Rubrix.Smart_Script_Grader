import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { q3Rubric } from "@/data/demo";
import { examQuestion } from "@/data/exam-content";
import { RubricReviewCard } from "./RubricReviewCard";

describe("RubricReviewCard", () => {
  it("shows question 3 with the suggested total", () => {
    render(<RubricReviewCard />);
    expect(screen.getByRole("region", { name: "Question 3 marking" })).not.toHaveAttribute("lang");
    expect(screen.getByText("Question 3 · Newton's laws")).toBeInTheDocument();
    expect(screen.getByText("নিউটনের গতির দ্বিতীয় সূত্রটি বিবৃত কর এবং একটি উদাহরণ দাও।")).toBeInTheDocument();
    expect(screen.getByText("State Newton's second law of motion and give an example.")).toBeInTheDocument();
    expect(screen.getByLabelText("Question total")).toHaveTextContent("3.5/ 5");
  });

  it("lists every rubric point with its reason and the student's words", () => {
    render(<RubricReviewCard />);
    for (const point of q3Rubric) {
      expect(screen.getByText(point.title)).toBeInTheDocument();
      expect(screen.getByText(point.reason)).toBeInTheDocument();
      expect(screen.getByText(`“${point.quote}”`)).toBeInTheDocument();
    }
    expect(screen.getByRole("heading", { level: 3, name: "Your rubric, point by point" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Model answer" })).toHaveAttribute("href", "/teacher/exams/new/");
  });

  it("updates the total when the teacher changes a mark", async () => {
    render(<RubricReviewCard />);
    await userEvent.click(screen.getByRole("button", { name: "Add half a mark to Writes F = ma and the unit of force" }));
    expect(screen.getByLabelText("Question total")).toHaveTextContent("4/ 5");
  });

  it("reports changes to a parent that controls the marks", async () => {
    const onPointsChange = vi.fn();
    render(<RubricReviewCard points={q3Rubric} onPointsChange={onPointsChange} />);
    await userEvent.click(screen.getByRole("button", { name: /Take half a mark off States the law/ }));
    expect(onPointsChange).toHaveBeenCalledOnce();
    expect(onPointsChange.mock.calls[0][0][0].awarded).toBe(1.5);
  });

  it("shows any question of the paper with its own rubric", async () => {
    const q5 = examQuestion(5);
    render(<RubricReviewCard question={5} />);
    const card = screen.getByRole("region", { name: "Question 5 marking" });
    expect(within(card).getByText("Question 5 · Friction")).toBeInTheDocument();
    expect(within(card).getByText(q5.questionBn)).toBeInTheDocument();
    expect(within(card).getByText(q5.questionEn)).toBeInTheDocument();
    expect(within(card).getByLabelText("Question total")).toHaveTextContent("2.5/ 5");
    expect(within(card).getAllByRole("listitem")).toHaveLength(q5.rubric.length);
    for (const point of q5.rubric) expect(within(card).getByText(point.title)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Add half a mark to Gives an example of each type (½ each)" }));
    expect(within(card).getByLabelText("Question total")).toHaveTextContent("3/ 5");
  });

  it("keeps the teacher's own marks for each question it shows", async () => {
    const { rerender } = render(<RubricReviewCard question={3} />);
    await userEvent.click(screen.getByRole("button", { name: "Add half a mark to Writes F = ma and the unit of force" }));
    rerender(<RubricReviewCard question={6} />);
    expect(screen.getByLabelText("Question total")).toHaveTextContent("5/ 7");
    rerender(<RubricReviewCard question={3} />);
    expect(screen.getByLabelText("Question total")).toHaveTextContent("4/ 5");
  });

  it("speaks Bangla when asked, with Bangla numerals", async () => {
    render(<RubricReviewCard lang="bn" />);
    const card = screen.getByRole("region", { name: "প্রশ্ন ৩-এর নম্বর" });
    expect(card).toHaveAttribute("lang", "bn");
    expect(within(card).getByText("প্রশ্ন ৩ · নিউটনের গতিসূত্র")).toBeInTheDocument();
    expect(within(card).getByRole("heading", { level: 3, name: "আপনার রুব্রিক, প্রতিটি পয়েন্ট ধরে" })).toBeInTheDocument();
    expect(within(card).getByRole("link", { name: "মডেল উত্তর" })).toHaveAttribute("href", "/teacher/exams/new/");
    expect(within(card).getByLabelText("প্রশ্নের মোট নম্বর")).toHaveTextContent("৩.৫/ ৫");
    expect(within(card).getAllByText("পূর্ণমান ২")).toHaveLength(2);
    expect(within(card).getByText("পূর্ণমান ১")).toBeInTheDocument();
    for (const point of q3Rubric) {
      expect(within(card).getByText(point.titleBn)).toBeInTheDocument();
      expect(within(card).getByText(point.reasonBn)).toBeInTheDocument();
    }
    expect(within(card).queryByText("Your rubric, point by point")).not.toBeInTheDocument();
    expect(within(card).queryByText(/State Newton's second law/)).not.toBeInTheDocument();
    expect(within(card).getByRole("group", { name: "F = ma এবং বলের একক-এর নম্বর" })).toHaveTextContent("০.৫");
    await userEvent.click(within(card).getByRole("button", { name: "F = ma এবং বলের একক: আধা নম্বর বাড়ান" }));
    expect(within(card).getByLabelText("প্রশ্নের মোট নম্বর")).toHaveTextContent("৪/ ৫");
    await userEvent.click(within(card).getByRole("button", { name: "সূত্রের বিবৃতি, বলের দিকসহ: আধা নম্বর কমান" }));
    expect(within(card).getByLabelText("প্রশ্নের মোট নম্বর")).toHaveTextContent("৩.৫/ ৫");
  });
});
