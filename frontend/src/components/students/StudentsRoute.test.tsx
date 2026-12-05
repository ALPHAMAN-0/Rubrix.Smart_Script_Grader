import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StudentsRoute } from "./StudentsRoute";

const params = vi.hoisted(() => ({ value: "" }));

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/teacher/students/"),
  useRouter: vi.fn(() => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() })),
  useSearchParams: vi.fn(() => new URLSearchParams(params.value)),
}));

describe("StudentsRoute", () => {
  it("opens the panel of the student named by ?roll=", () => {
    params.value = "roll=17";
    render(<StudentsRoute />);
    expect(screen.getByRole("dialog", { name: "Nusrat Jahan" })).toBeInTheDocument();
  });

  it("shows only the roster without a roll", () => {
    params.value = "";
    render(<StudentsRoute />);
    expect(screen.getByRole("heading", { level: 1, name: "Students" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
