import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LandingPage } from "./LandingPage";

const REPO = "https://github.com/ALPHAMAN-0/Rubrix.Smart_Script_Grader";

function region(name: string | RegExp) {
  return screen.getByRole("region", { name });
}

describe("LandingPage", () => {
  it("has one h1 with the design's headline", () => {
    render(<LandingPage />);
    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent("Handwritten scripts, marked with reasons.");
    expect(screen.getByRole("heading", { level: 1, name: "Handwritten scripts, marked with reasons." })).toBeInTheDocument();
  });

  it("renders its own main landmark", () => {
    render(<LandingPage />);
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
  });

  it("links the nav items to sections that exist on the page", () => {
    const { container } = render(<LandingPage />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    const anchors = [
      ["How it works", "#how"],
      ["For teachers", "#teachers"],
      ["For students", "#students"],
      ["Bangla", "#bangla"],
      ["Impact", "#impact"],
    ] as const;
    for (const [name, href] of anchors) {
      expect(within(nav).getByRole("link", { name })).toHaveAttribute("href", href);
      expect(container.querySelector(href)).not.toBeNull();
    }
  });

  it("sends Sign in to the demo sign-in, Try the demo to the teacher workspace and বাংলা to the Bangla page", () => {
    render(<LandingPage />);
    // RubricReviewCard has its own <header>, so find the page header through the main nav.
    const header = screen.getByRole("navigation", { name: "Main" }).closest("header")!;
    expect(within(header).getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/signin/");
    expect(within(header).getByRole("link", { name: "Try the demo" })).toHaveAttribute("href", "/teacher/");
    expect(within(header).getByRole("link", { name: "বাংলা" })).toHaveAttribute("href", "/bn/");
  });

  it("stays an English page: no lang override on its landmarks", () => {
    render(<LandingPage />);
    expect(screen.getByRole("main")).not.toHaveAttribute("lang");
    expect(screen.getByRole("contentinfo")).not.toHaveAttribute("lang");
  });

  it("leads the hero into the demo exam and down to how it works", () => {
    render(<LandingPage />);
    expect(screen.getByRole("link", { name: "Try the demo exam" })).toHaveAttribute("href", "/teacher/");
    expect(screen.getByRole("link", { name: "See how it works" })).toHaveAttribute("href", "#how");
  });

  it("shows the hero's Bangla line, its three facts and the marked page", () => {
    render(<LandingPage />);
    expect(screen.getByText("For teachers who mark handwritten exams")).toBeInTheDocument();
    expect(screen.getByText(/হাতে লেখা খাতা, আপনার রুব্রিকে মূল্যায়ন।/)).toHaveAttribute("lang", "bn");
    const facts = screen.getByRole("list", { name: "What Rubrix works with" });
    expect(within(facts).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Phone photos or scans",
      "Bangla and English",
      "You approve every mark",
    ]);
    expect(screen.getByRole("figure", { name: "Nusrat Jahan's answer to question 3, page 2" })).toBeInTheDocument();
    expect(screen.getByText("Handwriting read")).toBeInTheDocument();
    expect(screen.getByText("94% sure")).toBeInTheDocument();
  });

  it("enters the hero once: copy and visual are staggered, the underline draws in", () => {
    const { container } = render(<LandingPage />);
    const entering = container.querySelectorAll("[data-enter]");
    expect(entering.length).toBe(2);
    expect((entering[1] as HTMLElement).style.getPropertyValue("--enter-delay")).not.toBe("");
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.querySelector(".pen-draw")).not.toBeNull();
  });

  it("lists the three problems", () => {
    render(<LandingPage />);
    const problem = region("After every exam, a stack of scripts and a score with no reasons.");
    const rows = within(problem).getAllByRole("listitem");
    expect(rows).toHaveLength(3);
    expect(rows.map((r) => within(r).getByRole("heading", { level: 3 }).textContent)).toEqual([
      "Hours of marking, by hand",
      "Marks that depend on the examiner",
      "A number, but no reasons",
    ]);
  });

  it("walks through the six steps in order and never skips the review", () => {
    render(<LandingPage />);
    const how = region("From a pile of scripts to feedback for every student");
    const steps = within(how).getAllByRole("listitem");
    expect(steps.map((s) => within(s).getByRole("heading", { level: 3 }).textContent)).toEqual([
      "Set your rubric",
      "Upload the scripts",
      "Clean the pages",
      "Read the handwriting",
      "Suggest marks, with reasons",
      "You review and release",
    ]);
    expect(within(steps[5]).getByText("Step 6")).toBeInTheDocument();
    expect(
      within(how).getByText("Step 6 is never skipped. Marks and feedback reach students only after you approve them."),
    ).toBeInTheDocument();
  });

  it("puts the interactive rubric card in the For teachers section", async () => {
    render(<LandingPage />);
    const teachers = region("You have the last word on every mark");
    const card = within(teachers).getByRole("region", { name: "Question 3 marking" });
    expect(within(card).getByLabelText("Question total")).toHaveTextContent("3.5/ 5");
    await userEvent.click(within(card).getByRole("button", { name: "Add half a mark to Writes F = ma and the unit of force" }));
    expect(within(card).getByLabelText("Question total")).toHaveTextContent("4/ 5");
    expect(within(teachers).getAllByRole("listitem").length).toBeGreaterThanOrEqual(4);
  });

  it("shows what the student wrote and what Rubrix read, flagging the unsure word", () => {
    render(<LandingPage />);
    const bangla = region("Reads Bangla the way students write it");
    expect(within(bangla).getByText("What the student wrote")).toBeInTheDocument();
    expect(within(bangla).getByText("What Rubrix read")).toBeInTheDocument();
    expect(within(bangla).getByText("Nusrat Jahan · Page 2, line 2")).toBeInTheDocument();
    expect(within(bangla).getByText(/Check one word:/)).toHaveTextContent("Check one word: “ভরবেগের” is 71% sure, so you see it first.");
    expect(within(bangla).getByText("Mixed script kept")).toBeInTheDocument();
  });

  it("shows two phones for students that assistive tech skips", () => {
    render(<LandingPage />);
    const students = region("Students see where their marks went");
    const phones = within(students).getAllByRole("figure");
    expect(phones).toHaveLength(2);
    for (const name of ["Phone showing Nusrat Jahan's result in Bangla", "Phone showing Nusrat Jahan's feedback on question 3"]) {
      const phone = within(students).getByRole("figure", { name });
      const screenEl = phone.querySelector("[aria-hidden='true'][inert]");
      expect(screenEl).not.toBeNull();
      expect(screenEl).toHaveTextContent("9:41");
    }
  });

  it("explains the SDG targets and how impact will be measured", () => {
    render(<LandingPage />);
    const impact = region("Better feedback for students, more time for teachers");
    const learning = within(impact).getByRole("heading", { level: 3, name: /Learning outcomes/ });
    expect(learning).toHaveTextContent("SDG 4.1");
    const teachers = within(impact).getByRole("heading", { level: 3, name: /Teachers/ });
    expect(teachers).toHaveTextContent("SDG 4.c");
    const measures = within(impact).getByRole("list", { name: "How we will measure it" });
    expect(within(measures).getAllByRole("listitem")).toHaveLength(4);
    expect(within(measures).getByText("Time to mark one script, with and without Rubrix")).toBeInTheDocument();
  });

  it("ends with a band that opens the demo exam or the project", () => {
    render(<LandingPage />);
    const cta = region("See it on a real exam");
    expect(within(cta).getByText(/42 marked scripts/)).toBeInTheDocument();
    expect(within(cta).getByRole("link", { name: "Open the demo exam" })).toHaveAttribute("href", "/teacher/review/");
    expect(within(cta).getByRole("link", { name: "View the project" })).toHaveAttribute("href", REPO);
  });

  it("has footer links that land and the fictional-names note", () => {
    render(<LandingPage />);
    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByRole("link", { name: "How it works" })).toHaveAttribute("href", "#how");
    expect(within(footer).getByRole("link", { name: "Contact" })).toHaveAttribute("href", `${REPO}/issues`);
    expect(within(footer).getByRole("link", { name: "GitHub" })).toHaveAttribute("href", REPO);
    expect(within(footer).queryByRole("link", { name: "Privacy" })).toBeNull();
    expect(within(footer).getByText("Screens show sample data. All names are fictional.")).toBeInTheDocument();
  });
});
