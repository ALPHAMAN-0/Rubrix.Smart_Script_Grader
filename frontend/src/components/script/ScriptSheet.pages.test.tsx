import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Q3_LINES, SCRIPT_PAGE, SCRIPT_PAGES, ScriptSheet } from "./ScriptSheet";

const figure = (name: string | RegExp) => screen.getByRole("figure", { name });
const sheetHeight = (el: HTMLElement) => (el.firstElementChild as HTMLElement).style.height;
const line = (text: string) => screen.getByText(text, { selector: "p" });

describe("ScriptSheet pages", () => {
  it("draws page 1 with questions 1 and 2 and their red pen", () => {
    render(<ScriptSheet page={1} />);
    const sheet = figure("Nusrat Jahan's script, page 1");
    expect(within(sheet).getByText("Page 1")).toBeInTheDocument();
    expect(line("১। বেগ : সময়ের সাথে বস্তুর সরণের হারকে")).toBeInTheDocument();
    expect(line("= 12 ÷ 5")).toBeInTheDocument();
    expect(screen.getByText("v − u?")).toBeInTheDocument();
    expect(screen.getByText("Question 1, point 3:")).toBeInTheDocument();
    expect(screen.getByText("Question 2, point 4:")).toBeInTheDocument();
    expect(screen.getByText("Question 2 total:")).toBeInTheDocument();
    expect(sheetHeight(sheet)).toBe("calc(var(--su) * 744)");
    expect(screen.queryByTitle("Rubrix is not sure of this word")).not.toBeInTheDocument();
  });

  it("draws page 3 with the end of question 4 and question 5's doubtful word", () => {
    render(<ScriptSheet page={3} />);
    figure("Nusrat Jahan's script, page 3");
    expect(line("∴ F = 20 N")).toBeInTheDocument();
    expect(line("(ii) পিছলানো ঘর্ষণ")).toBeInTheDocument();
    expect(screen.getByText("Δp?")).toBeInTheDocument();
    expect(screen.getByText("4 types?")).toBeInTheDocument();
    expect(screen.getByText("2½")).toBeInTheDocument();
    expect(screen.getByTitle("Rubrix is not sure of this word")).toBeInTheDocument();
  });

  it("draws page 4 with question 6", () => {
    render(<ScriptSheet page={4} />);
    figure("Nusrat Jahan's script, page 4");
    expect(line("শক্তি : কাজ করার সামর্থ্যকে শক্তি বলে।")).toBeInTheDocument();
    expect(screen.getByText("which energy?")).toBeInTheDocument();
    expect(screen.getAllByText(/^\+/)).toHaveLength(5);
  });

  it("shows question 4's first marks on page 2 when no question is focused", () => {
    render(<ScriptSheet page={2} />);
    figure("Nusrat Jahan's script, page 2");
    expect(screen.getByText("Question 4, point 1:")).toBeInTheDocument();
    expect(screen.getByText("Question 3, point 1:")).toBeInTheDocument();
    expect(line("p = mv ; একক kg m/s")).not.toHaveClass("opacity-40");
  });

  it("keeps round 1's page 2 by default: question 3 focused, question 4 faded and unmarked", () => {
    render(<ScriptSheet />);
    expect(line("p = mv ; একক kg m/s")).toHaveClass("opacity-40");
    expect(line("অর্থাৎ , F = ma")).not.toHaveClass("opacity-40");
    expect(screen.getByText("Point 1:")).toBeInTheDocument();
    expect(screen.queryByText(/Question 4/)).not.toBeInTheDocument();
    expect(screen.getAllByText(/^\+/)).toHaveLength(3);
  });
});

describe("ScriptSheet focus", () => {
  it("crops to one answer and starts on the page it begins on", () => {
    render(<ScriptSheet focus={5} />);
    const sheet = figure("Nusrat Jahan's answer to question 5, page 3");
    expect(sheetHeight(sheet)).toBe("calc(var(--su) * 396)");
    expect(line("(i) স্থিতি ঘর্ষণ")).not.toHaveClass("opacity-40");
    expect(screen.queryByText("(গ) গড় বল, F = ভরবেগের পরিবর্তন ÷ সময়")).not.toBeInTheDocument();
    expect(screen.queryByText("Δp?")).not.toBeInTheDocument();
    expect(screen.getByText("4 types?")).toBeInTheDocument();
    expect(screen.getByTitle("Rubrix is not sure of this word")).toBeInTheDocument();
  });

  it("fades the other answers and hides their red pen on a full page", () => {
    render(<ScriptSheet page={3} focus={4} lines="page" />);
    figure("Nusrat Jahan's answer to question 4, page 3");
    expect(line("৫। দুটি তল একটির উপর দিয়ে আরেকটি চলতে")).toHaveClass("opacity-40");
    expect(line("F = 10 ÷ 0.5")).not.toHaveClass("opacity-40");
    expect(screen.getByText("Δp?")).toBeInTheDocument();
    expect(screen.queryByText("4 types?")).not.toBeInTheDocument();
    expect(screen.queryByTitle("Rubrix is not sure of this word")).not.toBeInTheDocument();
  });

  it("shows question 4's start on page 2 without question 3's marks", () => {
    render(<ScriptSheet focus={4} />);
    figure("Nusrat Jahan's answer to question 4, page 2");
    expect(screen.queryByText("unit?")).not.toBeInTheDocument();
    expect(screen.queryByText("বস্তুর ভরবেগের পরিবর্তনের হার তার উপর প্রযুক্ত")).not.toBeInTheDocument();
    expect(screen.getByText("Point 3:")).toBeInTheDocument();
  });

  it("draws a page with every line faded when the focused answer is elsewhere", () => {
    render(<ScriptSheet page={4} focus={1} />);
    expect(sheetHeight(figure("Nusrat Jahan's answer to question 1, page 4"))).toBe("calc(var(--su) * 744)");
    expect(line("কাজ বলে। W = F × s")).toHaveClass("opacity-40");
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });

  it("keeps lines=\"answer\" as round 1's 430px preview of question 3", () => {
    render(<ScriptSheet lines="answer" />);
    expect(sheetHeight(figure("Nusrat Jahan's answer to question 3, page 2"))).toBe("calc(var(--su) * 430)");
  });

  it("lets cropTo win over the answer's window", () => {
    render(<ScriptSheet lines="answer" cropTo={300} />);
    expect(sheetHeight(figure(/question 3/))).toBe("calc(var(--su) * 300)");
    expect(screen.queryByText("কিন্তু মালভর্তি ঠেলাগাড়ি ঠেলতে বেশি বল লাগে।")).not.toBeInTheDocument();
  });
});

describe("ScriptSheet live marks", () => {
  it("writes the margin total and point marks from the marks prop", () => {
    render(<ScriptSheet focus={5} marks={{ 5: [1, 1.5, 1] }} />);
    expect(screen.getByText("3½")).toBeInTheDocument();
    expect(screen.getByText("+1½")).toBeInTheDocument();
  });

  it("uses the marks prop for question 3 on the default page", () => {
    render(<ScriptSheet marks={{ 3: [2, 1, 2] }} />);
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getAllByText("+2")).toHaveLength(2);
  });

  it("lets the points prop override question 3's marks", () => {
    render(<ScriptSheet marks={{ 3: [0, 0, 0] }} points={[{ id: 1, awarded: 2 }, { id: 2, awarded: 1 }, { id: 3, awarded: 1.5 }]} />);
    expect(screen.getByText("4½")).toBeInTheDocument();
    expect(screen.getByText("+1½")).toBeInTheDocument();
  });

  it("writes Bangla numerals on other pages too", () => {
    render(<ScriptSheet page={3} focus={5} digits="bangla" label="তোমার উত্তর, প্রশ্ন ৫" />);
    figure("তোমার উত্তর, প্রশ্ন ৫");
    expect(screen.getByText("২½")).toBeInTheDocument();
    expect(screen.getByText("+½")).toBeInTheDocument();
  });

  it("animates the red pen in the same order as round 1", () => {
    const { container } = render(<ScriptSheet animate />);
    const delayOf = (text: string) => (screen.getByText(text).closest(".pen-draw") as HTMLElement).style.getPropertyValue("--pen-delay");
    expect(delayOf("3½")).toBe("300ms");
    expect(delayOf("unit?")).toBe("750ms");
    expect(delayOf("and acceleration?")).toBe("950ms");
    expect(container.querySelectorAll(".pen-draw")).toHaveLength(9);
  });
});

describe("ScriptSheet exports", () => {
  it("keeps round 1's exports", () => {
    expect(SCRIPT_PAGE).toEqual({ width: 560, height: 744 });
    expect(Q3_LINES).toHaveLength(11);
    expect(Q3_LINES[1].text).toBe("বস্তুর ভরবেগের পরিবর্তনের হার তার উপর প্রযুক্ত");
    expect(Q3_LINES.filter((l) => l.next).map((l) => l.top)).toEqual([478, 512, 546, 580]);
    expect(SCRIPT_PAGES).toHaveLength(4);
  });
});
