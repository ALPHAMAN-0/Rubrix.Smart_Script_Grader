import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReviewRoute } from "./ReviewRoute";

const params = vi.hoisted(() => ({ value: "" }));

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/teacher/review/"),
  useRouter: vi.fn(() => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() })),
  useSearchParams: vi.fn(() => new URLSearchParams(params.value)),
}));

beforeEach(() => localStorage.clear());

describe("ReviewRoute", () => {
  it("opens the question named by ?q=", () => {
    params.value = "q=5";
    render(<ReviewRoute />);
    expect(screen.getByRole("region", { name: "Question 5 marking" })).toBeInTheDocument();
    expect(screen.getByRole("figure", { name: "Nusrat Jahan's answer to question 5, page 3" })).toBeInTheDocument();
  });

  it("opens question 3 without ?q= or with a question the paper does not have", () => {
    for (const value of ["", "q=9", "q=abc"]) {
      params.value = value;
      const { unmount } = render(<ReviewRoute />);
      expect(screen.getByRole("region", { name: "Question 3 marking" })).toBeInTheDocument();
      unmount();
    }
  });
});
