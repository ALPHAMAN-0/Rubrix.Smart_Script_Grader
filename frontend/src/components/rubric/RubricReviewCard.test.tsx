import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { q3Rubric } from "@/data/demo";
import { RubricReviewCard } from "./RubricReviewCard";

describe("RubricReviewCard", () => {
  it("shows question 3 with the suggested total", () => {
    render(<RubricReviewCard />);
    expect(screen.getByText("নিউটনের গতির দ্বিতীয় সূত্রটি বিবৃত কর এবং একটি উদাহরণ দাও।")).toBeInTheDocument();
    expect(screen.getByLabelText("Question total")).toHaveTextContent("3.5/ 5");
  });

  it("lists every rubric point with its reason and the student's words", () => {
    render(<RubricReviewCard />);
    for (const point of q3Rubric) {
      expect(screen.getByText(point.title)).toBeInTheDocument();
      expect(screen.getByText(point.reason)).toBeInTheDocument();
      expect(screen.getByText(`“${point.quote}”`)).toBeInTheDocument();
    }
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
});
