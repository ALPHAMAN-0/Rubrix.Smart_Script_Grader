import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { HeroMarkCard } from "./HeroMarkCard";

describe("HeroMarkCard", () => {
  it("shows question 3's suggested marks, point by point", () => {
    render(<HeroMarkCard />);
    expect(screen.getByText("Question 3 · Newton's laws")).toBeInTheDocument();
    expect(screen.getByText("Suggested total").parentElement).toHaveTextContent("Suggested total 3.5/ 5");
    const rows = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(rows).toEqual(["States the law2 of 2", "F = ma and its unit½ of 1", "Example linked to acceleration1 of 2"]);
  });

  it("accepts the marks as a toggle and says nothing was sent", async () => {
    const user = userEvent.setup();
    render(<HeroMarkCard />);
    const accept = screen.getByRole("button", { name: "Accept 3.5 marks" });
    expect(accept).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();

    await user.click(accept);
    expect(accept).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Accepted in this demo. Nothing is sent.");

    await user.click(accept);
    expect(accept).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });
});
