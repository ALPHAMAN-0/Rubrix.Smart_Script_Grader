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

  it("leads to the script once the marks are accepted", async () => {
    const user = userEvent.setup();
    render(<HeroMarkCard />);
    expect(screen.queryByRole("link", { name: "Open this script" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Accept 3.5 marks" }));
    expect(screen.getByRole("link", { name: "Open this script" })).toHaveAttribute("href", "/teacher/review/");

    await user.click(screen.getByRole("button", { name: "Accept 3.5 marks" }));
    expect(screen.queryByRole("link", { name: "Open this script" })).toBeNull();
  });

  it("speaks Bangla on the Bangla page, with Bangla numerals", async () => {
    const user = userEvent.setup();
    render(<HeroMarkCard lang="bn" />);
    expect(screen.getByText("প্রশ্ন ৩ · নিউটনের গতিসূত্র")).toBeInTheDocument();
    expect(screen.getByText("প্রস্তাবিত মোট").parentElement).toHaveTextContent("প্রস্তাবিত মোট ৩.৫/ ৫");
    const rows = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(rows).toEqual(["সূত্রের বিবৃতি, বলের দিকসহ২ / ২", "F = ma এবং বলের একক½ / ১", "ত্বরণের সাথে যুক্ত উদাহরণ১ / ২"]);

    await user.click(screen.getByRole("button", { name: "৩.৫ নম্বর গ্রহণ করুন" }));
    expect(screen.getByRole("status")).toHaveTextContent("ডেমোতে গ্রহণ করা হলো। কিছুই পাঠানো হয়নি।");
    expect(screen.getByRole("link", { name: "খাতাটি খুলুন" })).toHaveAttribute("href", "/teacher/review/");
  });
});
