import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { nusratAnswers } from "@/data/demo";
import { gradeFor } from "@/data/student";
import { formatBanglaMark, toBanglaDigits } from "@/lib/marks";
import { STORE_KEYS } from "@/lib/store-keys";
import { ResultScreen } from "./ResultScreen";

const questionList = () => screen.getByRole("list", { name: "প্রশ্নভিত্তিক নম্বর" });
const storedSettings = () => JSON.parse(localStorage.getItem(STORE_KEYS.settings) ?? "{}");

beforeEach(() => localStorage.clear());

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

  it("links every question to its own feedback page", () => {
    render(<ResultScreen />);
    const links = within(questionList()).getAllByRole("link");
    expect(links).toHaveLength(6);
    nusratAnswers.forEach((answer, i) => {
      expect(links[i]).toHaveAttribute("href", `/student/questions/${answer.number}/`);
      expect(links[i]).toHaveAccessibleName(new RegExp(answer.titleBn));
    });
    // The e2e contract: question 3's row is found by its topic.
    expect(links[2]).toHaveAccessibleName(/নিউটনের গতির দ্বিতীয় সূত্র/);
  });

  it("starts the practice set the teacher sent", () => {
    render(<ResultScreen />);
    expect(screen.getByText("শিরিন ম্যাডাম পাঠিয়েছেন")).toBeInTheDocument();
    expect(screen.getByText("নিউটনের গতিসূত্র: ৫টি অনুশীলনী প্রশ্ন")).toBeInTheDocument();
    expect(
      screen.getByText("যে রুব্রিক পয়েন্টে নম্বর কাটা গেছে, সেগুলো থেকে বানানো। সময় লাগবে প্রায় ১৫ মিনিট।"),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "অনুশীলন শুরু করো" })).toHaveAttribute("href", "/student/practice/");
    expect(screen.queryByText(/এই ডেমোতে/)).toBeNull();
  });

  describe("tab bar", () => {
    it("links the three tabs and marks the result tab as the current page", () => {
      render(<ResultScreen />);
      const nav = screen.getByRole("navigation", { name: "শিক্ষার্থীর মেনু" });
      const result = within(nav).getByRole("link", { name: "ফলাফল" });
      const practice = within(nav).getByRole("link", { name: "অনুশীলন" });
      const me = within(nav).getByRole("link", { name: "আমি" });
      expect(result).toHaveAttribute("href", "/student/");
      expect(result).toHaveAttribute("aria-current", "page");
      expect(practice).toHaveAttribute("href", "/student/practice/");
      expect(practice).not.toHaveAttribute("aria-current");
      expect(me).toHaveAttribute("href", "/student/me/");
      expect(me).not.toHaveAttribute("aria-current");
      // No "coming soon" notes any more.
      expect(within(nav).queryByRole("button")).toBeNull();
      expect(screen.queryByText(/শীঘ্রই আসছে/)).toBeNull();
    });

    it("is a plain strip when embedded", () => {
      render(<ResultScreen embedded />);
      expect(screen.queryByRole("navigation")).toBeNull();
      expect(screen.getByRole("link", { name: "ফলাফল" })).toHaveAttribute("aria-current", "page");
      expect(screen.getByRole("link", { name: "আমি" })).toHaveAttribute("href", "/student/me/");
    });
  });

  it("switches the screen's words to English and back, and remembers the choice", async () => {
    const { container, unmount } = render(<ResultScreen />);
    const toggle = screen.getByRole("button", { name: "English" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(container.firstElementChild).toHaveAttribute("lang", "bn");

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(storedSettings()).toMatchObject({ language: "en" });
    expect(container.firstElementChild).toHaveAttribute("lang", "en");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Annual exam result");
    expect(screen.getByText("Total marks")).toBeInTheDocument();
    expect(screen.getByText("22")).toBeInTheDocument();
    expect(screen.getByText("You got 73% of the marks")).toBeInTheDocument();
    expect(screen.getByText("3 more than Class test 2")).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Marks by question" });
    expect(within(list).getAllByRole("link")[2]).toHaveAccessibleName(/Newton's second law/);
    expect(within(list).getByText("3½")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start practice" })).toHaveAttribute("href", "/student/practice/");
    expect(screen.getByRole("link", { name: "Result" })).toHaveAttribute("aria-current", "page");

    // A new visit opens in English.
    unmount();
    render(<ResultScreen />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Annual exam result");

    await userEvent.click(screen.getByRole("button", { name: "English" }));
    expect(storedSettings()).toMatchObject({ language: "bn" });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("বার্ষিক পরীক্ষার ফল");
  });

  it("keeps the landing page's phone to itself: its toggle remembers nothing", async () => {
    localStorage.setItem(STORE_KEYS.settings, JSON.stringify({ language: "en" }));
    render(<ResultScreen embedded />);
    expect(screen.getByText("বার্ষিক পরীক্ষার ফল")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "English" }));
    expect(screen.getByText("Annual exam result")).toBeInTheDocument();
    expect(storedSettings()).toEqual({ language: "en" });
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
