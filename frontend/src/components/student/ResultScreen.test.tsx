import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { nusratAnswers, q3Rubric } from "@/data/demo";
import { gradeFor } from "@/data/student";
import { formatBanglaMark, toBanglaDigits } from "@/lib/marks";
import { ResultScreen } from "./ResultScreen";

const questionList = () => screen.getByRole("list", { name: "প্রশ্নভিত্তিক নম্বর" });

describe("ResultScreen (07 Student Result)", () => {
  it("is a page of its own: a main landmark and one h1", () => {
    const { container } = render(<ResultScreen />);
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^বার্ষিক পরীক্ষার ফল$/);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    // The tab bar stays at the bottom of the phone screen.
    expect(container.querySelector(".sticky")).not.toBeNull();
  });

  it("draws inside a phone frame when embedded: no main, no headings, nothing fixed or sticky", () => {
    const { container } = render(<ResultScreen embedded />);
    expect(screen.queryByRole("main")).toBeNull();
    expect(screen.queryAllByRole("heading")).toHaveLength(0);
    expect(screen.getByText("বার্ষিক পরীক্ষার ফল")).toBeInTheDocument();
    expect(container.querySelector(".sticky, .fixed, [class*='dvh'], [class*='h-screen']")).toBeNull();
  });

  it("names the student, the exam and when the result came out", () => {
    render(<ResultScreen />);
    expect(screen.getByText("নুসরাত জাহান · রোল ১৭ · নবম শ্রেণি, শাখা খ")).toBeInTheDocument();
    expect(screen.getByText("পদার্থবিজ্ঞান · ফল প্রকাশ ৪ ডিসেম্বর")).toBeInTheDocument();
  });

  it("adds up the total from the six questions: ২২ / ৩০, 73%, grade A", () => {
    render(<ResultScreen />);
    expect(screen.getByText("মোট নম্বর")).toBeInTheDocument();
    expect(screen.getByText("২২")).toBeInTheDocument();
    expect(screen.getByText("/ ৩০")).toBeInTheDocument();
    expect(screen.getByText("গ্রেড")).toBeInTheDocument();
    expect(screen.getByText("A")).toBeInTheDocument();
    expect(screen.getByText("৭৩% নম্বর পেয়েছ")).toBeInTheDocument();
    expect(screen.getByText("ক্লাস টেস্ট ২-এর চেয়ে ৩ বেশি")).toBeInTheDocument();
  });

  it("says the teacher approved every mark", () => {
    render(<ResultScreen />);
    expect(screen.getByText("শিরিন আক্তার প্রতিটি নম্বর দেখে অনুমোদন দিয়েছেন")).toBeInTheDocument();
    expect(
      screen.getByText("Rubrix নম্বরের প্রস্তাব দিয়েছিল, চূড়ান্ত নম্বর দিয়েছেন তোমার শিক্ষক।"),
    ).toBeInTheDocument();
  });

  it("lists the six questions with their Bangla marks", () => {
    render(<ResultScreen />);
    expect(screen.getByText("প্রশ্নে চাপ দিলে মন্তব্য দেখবে")).toBeInTheDocument();
    const rows = within(questionList()).getAllByRole("listitem");
    expect(rows).toHaveLength(6);
    nusratAnswers.forEach((answer, i) => {
      const row = within(rows[i]);
      expect(row.getByText(answer.titleBn)).toBeInTheDocument();
      expect(row.getByText(answer.noteBn)).toBeInTheDocument();
      expect(row.getByText(formatBanglaMark(answer.awarded))).toBeInTheDocument();
      expect(row.getByText(`/${toBanglaDigits(answer.max)}`)).toBeInTheDocument();
    });
    expect(within(rows[2]).getByText("৩½")).toBeInTheDocument();
    expect(within(rows[4]).getByText("২½")).toBeInTheDocument();
  });

  it("links only question 3 to its feedback page", () => {
    render(<ResultScreen />);
    const links = within(questionList()).getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName(/নিউটনের গতির দ্বিতীয় সূত্র/);
    expect(links[0]).toHaveAttribute("href", "/student/questions/3/");
  });

  it("shows what the practice set covers, since the practice page is not built yet", async () => {
    render(<ResultScreen />);
    expect(screen.getByText("শিরিন ম্যাডাম পাঠিয়েছেন")).toBeInTheDocument();
    expect(screen.getByText("নিউটনের গতিসূত্র: ৫টি অনুশীলনী প্রশ্ন")).toBeInTheDocument();
    expect(
      screen.getByText("যে রুব্রিক পয়েন্টে নম্বর কাটা গেছে, সেগুলো থেকে বানানো। সময় লাগবে প্রায় ১৫ মিনিট।"),
    ).toBeInTheDocument();
    const start = screen.getByRole("button", { name: "অনুশীলন শুরু করো" });
    expect(start).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText(q3Rubric[0].titleBn)).toBeNull();

    await userEvent.click(start);
    expect(start).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/এই ডেমোতে/)).toBeInTheDocument();
    for (const point of q3Rubric) expect(screen.getByText(point.titleBn)).toBeInTheDocument();

    await userEvent.click(start);
    expect(screen.queryByText(q3Rubric[0].titleBn)).toBeNull();
  });

  describe("tab bar", () => {
    afterEach(() => vi.useRealTimers());

    it("marks the result tab as the current page", () => {
      render(<ResultScreen />);
      const nav = screen.getByRole("navigation", { name: "শিক্ষার্থীর মেনু" });
      const current = within(nav).getByRole("link", { name: "ফলাফল" });
      expect(current).toHaveAttribute("aria-current", "page");
      expect(current).toHaveAttribute("href", "/student/");
    });

    // fireEvent, not userEvent: Testing Library's async wrapper waits on a
    // setTimeout that Vitest's fake timers would hold forever.
    it("says practice and profile are coming soon, then the note goes away", () => {
      vi.useFakeTimers();
      render(<ResultScreen />);
      const status = screen.getByRole("status");
      expect(status).toBeEmptyDOMElement();

      fireEvent.click(screen.getByRole("button", { name: "অনুশীলন" }));
      expect(status).toHaveTextContent("অনুশীলন শীঘ্রই আসছে");

      fireEvent.click(screen.getByRole("button", { name: "আমি" }));
      expect(status).toHaveTextContent("আমি শীঘ্রই আসছে");

      act(() => vi.advanceTimersByTime(4000));
      expect(status).toBeEmptyDOMElement();
    });

    it("is a plain strip when embedded", () => {
      render(<ResultScreen embedded />);
      expect(screen.queryByRole("navigation")).toBeNull();
      expect(screen.getByRole("link", { name: "ফলাফল" })).toHaveAttribute("aria-current", "page");
    });
  });

  it("switches the screen's words to English and back", async () => {
    const { container } = render(<ResultScreen />);
    const toggle = screen.getByRole("button", { name: "English" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(container.firstElementChild).toHaveAttribute("lang", "bn");

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(container.firstElementChild).toHaveAttribute("lang", "en");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Annual exam result");
    expect(screen.getByText("Total marks")).toBeInTheDocument();
    expect(screen.getByText("22")).toBeInTheDocument();
    expect(screen.getByText("You got 73% of the marks")).toBeInTheDocument();
    expect(screen.getByText("3 more than Class test 2")).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Marks by question" });
    expect(within(list).getByRole("link")).toHaveAccessibleName(/Newton's second law/);
    expect(within(list).getByText("3½")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Start practice" }));
    const covered = screen.getByRole("list", { name: /rubric points of question 3/ });
    expect(within(covered).getByText(q3Rubric[1].title)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Result" })).toHaveAttribute("aria-current", "page");

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("বার্ষিক পরীক্ষার ফল");
  });
});

describe("gradeFor", () => {
  it("follows the Bangladesh secondary grading scale", () => {
    expect(gradeFor(100)).toBe("A+");
    expect(gradeFor(80)).toBe("A+");
    expect(gradeFor(73)).toBe("A");
    expect(gradeFor(65)).toBe("A-");
    expect(gradeFor(55)).toBe("B");
    expect(gradeFor(45)).toBe("C");
    expect(gradeFor(33)).toBe("D");
    expect(gradeFor(32)).toBe("F");
  });
});
