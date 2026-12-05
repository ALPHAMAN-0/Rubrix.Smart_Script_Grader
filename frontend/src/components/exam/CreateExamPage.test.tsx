import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DetailsPage, { metadata as detailsMetadata } from "@/app/teacher/(workspace)/exams/new/details/page";
import Page, { metadata } from "@/app/teacher/(workspace)/exams/new/page";

vi.mock("next/navigation", () => ({
  usePathname: () => "/teacher/exams/new/",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(""),
}));

describe("/teacher/exams/new/", () => {
  it("renders the exam editor under its own title", () => {
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Annual exam · Physics, Class 9");
    expect(screen.getByRole("heading", { level: 2, name: "Question 3" })).toBeInTheDocument();
    expect(metadata.title).toBe("New exam: questions & rubric");
  });
});

describe("/teacher/exams/new/details/", () => {
  it("renders the exam details step under the exam's title", () => {
    render(<DetailsPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Annual exam · Physics, Class 9");
    expect(screen.getByRole("heading", { level: 2, name: "Exam details" })).toBeInTheDocument();
    expect(detailsMetadata.title).toBe("New exam: details");
  });
});
