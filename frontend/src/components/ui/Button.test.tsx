import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Check } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("is a plain button that does not submit forms by default", () => {
    render(<Button>Accept</Button>);
    expect(screen.getByRole("button", { name: "Accept" })).toHaveAttribute("type", "button");
  });

  it("becomes a link when given an href", () => {
    render(<Button href="/teacher/">Try the demo</Button>);
    expect(screen.getByRole("link", { name: "Try the demo" })).toHaveAttribute("href", "/teacher/");
  });

  it("hides its icon from screen readers", () => {
    const { container } = render(<Button icon={Check}>Approve</Button>);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("calls onClick", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("carries its variant for styling", () => {
    render(<Button variant="secondary">Upload</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("data-variant", "secondary");
  });
});
