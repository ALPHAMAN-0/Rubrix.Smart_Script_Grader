import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Page, { metadata } from "@/app/teacher/(workspace)/exams/release/page";

describe("/teacher/exams/release/", () => {
  it("renders review & release under its own title", () => {
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Review & release$/);
    expect(metadata.title).toBe("Review & release");
  });
});
