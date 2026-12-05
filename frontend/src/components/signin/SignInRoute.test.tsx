import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Page, { metadata } from "@/app/signin/page";

describe("the /signin/ route", () => {
  it("renders the demo sign-in with its title", () => {
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Sign in to Rubrix");
    expect(metadata.title).toBe("Sign in");
  });
});
