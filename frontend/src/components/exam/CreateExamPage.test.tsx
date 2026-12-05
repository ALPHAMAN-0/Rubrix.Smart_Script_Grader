import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Page, { metadata } from "@/app/teacher/(workspace)/exams/new/page";

describe("/teacher/exams/new/", () => {
  it("renders the exam editor under its own title", () => {
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Annual exam · Physics, Class 9");
    expect(metadata.title).toBe("New exam: questions & rubric");
  });
});
