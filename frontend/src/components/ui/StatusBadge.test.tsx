import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusBadge } from "./StatusBadge";

describe("StatusBadge", () => {
  it("always pairs an icon with words, never colour alone", () => {
    const { container } = render(<StatusBadge status="approved" />);
    expect(screen.getByText("Approved")).toBeInTheDocument();
    const icon = container.querySelector("svg");
    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  it.each([
    ["ai", "AI marking"],
    ["lost", "Marks lost"],
    ["approved", "Approved"],
    ["review", "Needs review"],
  ] as const)("names the %s status '%s'", (status, words) => {
    render(<StatusBadge status={status} />);
    expect(screen.getByText(words)).toBeInTheDocument();
  });

  it("lets a screen use its own words with a preset look", () => {
    render(<StatusBadge status="review">2 need you</StatusBadge>);
    expect(screen.getByText("2 need you")).toBeInTheDocument();
    expect(screen.queryByText("Needs review")).not.toBeInTheDocument();
  });

  it("marks its tone for styling", () => {
    render(<StatusBadge status="lost" />);
    expect(screen.getByText("Marks lost").closest("[data-tone]")).toHaveAttribute("data-tone", "pen");
  });
});
