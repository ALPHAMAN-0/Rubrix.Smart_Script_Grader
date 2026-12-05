import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo, LogoMark, Wordmark } from "./Logo";

describe("LogoMark", () => {
  it("draws the R whose leg is the teacher's red tick, on an ink tile", () => {
    const { container } = render(<LogoMark />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("[data-part='tile']")).toHaveAttribute("fill", "var(--ink)");
    expect(container.querySelector("[data-part='letter']")).toHaveAttribute("fill", "#fff");
    expect(container.querySelector("[data-part='tick']")).toHaveAttribute("fill", "var(--pen)");
  });

  it("turns white with an ink letter on dark backgrounds", () => {
    const { container } = render(<LogoMark tone="reverse" />);
    expect(container.querySelector("[data-part='tile']")).toHaveAttribute("fill", "#fff");
    expect(container.querySelector("[data-part='letter']")).toHaveAttribute("fill", "var(--ink)");
    expect(container.querySelector("[data-part='tick']")).toHaveAttribute("fill", "var(--pen)");
  });

  it("scales to the size it is given", () => {
    const { container } = render(<LogoMark size={64} />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("width", "64");
    expect(svg).toHaveAttribute("height", "64");
  });
});

describe("Wordmark", () => {
  it("reads as Rubrix while the i's dot is drawn as a small red tick", () => {
    const { container } = render(<Wordmark />);
    expect(screen.getByText("Rubrix", { selector: ".sr-only" })).toBeInTheDocument();
    expect(container.querySelector("[aria-hidden='true']")).toHaveTextContent("Rubrıx");
    expect(container.querySelector("[data-part='i-tick']")).not.toBeNull();
  });
});

describe("Logo", () => {
  it("is a link home named for screen readers", () => {
    render(<Logo />);
    expect(screen.getByRole("link", { name: "Rubrix home" })).toHaveAttribute("href", "/");
  });

  it("can lead elsewhere and carry a tagline", () => {
    render(<Logo href="/teacher/" tagline="Smart Script Grader" />);
    expect(screen.getByRole("link", { name: "Rubrix home" })).toHaveAttribute("href", "/teacher/");
    expect(screen.getByText("Smart Script Grader")).toBeInTheDocument();
  });

  it("uses white type and the reversed mark on dark backgrounds", () => {
    const { container } = render(<Logo tone="reverse" />);
    expect(container.querySelector("[data-part='tile']")).toHaveAttribute("fill", "#fff");
    expect(screen.getByRole("link")).toHaveClass("text-white");
  });
});
