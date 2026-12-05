import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { usePathname } from "next/navigation";
import { describe, expect, it, vi } from "vitest";
import { AppSidebar } from "./AppSidebar";
import { FocusRail } from "./FocusRail";

const mockPath = (path: string) => vi.mocked(usePathname).mockReturnValue(path);

describe("AppSidebar", () => {
  it("lists the teacher workspace sections", () => {
    mockPath("/teacher/");
    render(<AppSidebar />);
    const nav = screen.getByRole("navigation", { name: "Teacher workspace" });
    for (const name of ["Home", "Exams & rubrics", "Upload scripts", "Review", "Students", "Analytics"]) {
      expect(within(nav).getByRole("link", { name: new RegExp(`^${name}`) })).toBeInTheDocument();
    }
  });

  it("marks the current page", () => {
    mockPath("/teacher/upload/");
    render(<AppSidebar />);
    expect(screen.getByRole("link", { name: "Upload scripts" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
  });

  it("says how many scripts wait for review", () => {
    mockPath("/teacher/");
    render(<AppSidebar />);
    expect(screen.getByRole("link", { name: "Review, 14 scripts waiting" })).toBeInTheDocument();
  });

  it("shows the school and the signed-in teacher", () => {
    mockPath("/teacher/");
    render(<AppSidebar />);
    expect(screen.getByText("Demo High School")).toBeInTheDocument();
    expect(screen.getByText("Shirin Akhter")).toBeInTheDocument();
  });

  it("switches the interface language", async () => {
    mockPath("/teacher/");
    render(<AppSidebar />);
    const bangla = screen.getByRole("button", { name: "বাংলা" });
    expect(bangla).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(bangla);
    expect(bangla).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "English" })).toHaveAttribute("aria-pressed", "false");
  });
});

describe("FocusRail", () => {
  it("keeps every section reachable by an icon link with a name", () => {
    mockPath("/teacher/review/");
    render(<FocusRail />);
    const nav = screen.getByRole("navigation", { name: "Teacher workspace" });
    expect(within(nav).getAllByRole("link")).toHaveLength(6);
    expect(within(nav).getByRole("link", { name: /^Review/ })).toHaveAttribute("aria-current", "page");
  });
});
