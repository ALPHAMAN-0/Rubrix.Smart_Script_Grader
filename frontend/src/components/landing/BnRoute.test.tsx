import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Page, { metadata } from "@/app/bn/page";

describe("the /bn/ route", () => {
  it("renders the Bangla landing page with Bangla metadata", () => {
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("হাতে লেখা খাতা, নম্বর কারণসহ।");
    expect(screen.getByRole("main")).toHaveAttribute("lang", "bn");
    expect(metadata.title).toEqual({ absolute: "Rubrix: হাতে লেখা খাতা, নম্বর কারণসহ" });
    expect(metadata.description).toMatch(/^Rubrix শিক্ষার্থীদের হাতে লেখা বাংলা ও ইংরেজি উত্তর পড়ে/);
    expect(metadata.alternates?.languages).toEqual({ en: "/", bn: "/bn/" });
    expect(metadata.openGraph).toMatchObject({ locale: "bn_BD", title: "Rubrix: হাতে লেখা খাতা, নম্বর কারণসহ" });
  });
});
