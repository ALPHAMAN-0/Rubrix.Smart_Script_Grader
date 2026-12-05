import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Page, { metadata } from "@/app/teacher/(workspace)/analytics/page";

describe("/teacher/analytics/", () => {
  it("renders the analytics screen under its own title", () => {
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Physics, Class 9 Section B");
    expect(metadata.title).toBe("Class analytics");
  });
});
