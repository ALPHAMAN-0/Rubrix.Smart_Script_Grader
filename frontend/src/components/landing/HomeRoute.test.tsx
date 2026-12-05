import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Page, { metadata } from "@/app/page";

describe("the / route", () => {
  it("renders the landing page with its headline and a full page title", () => {
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Handwritten scripts, marked with reasons.");
    expect(metadata.title).toEqual({ absolute: "Rubrix: handwritten scripts, marked with reasons" });
    expect(metadata.alternates?.languages).toEqual({ en: "/", bn: "/bn/" });
  });
});
