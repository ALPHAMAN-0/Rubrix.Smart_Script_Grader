import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { q3, q3Rubric } from "@/data/demo";
import { examQuestion, examQuestions } from "@/data/exam-content";
import { formatBanglaMark, toBanglaDigits } from "@/lib/marks";
import { STORE_KEYS } from "@/lib/store-keys";
import { FeedbackScreen } from "./FeedbackScreen";

// jsdom has <dialog> but not its modal methods: stand in for what the browser does.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    if (!this.hasAttribute("open")) return;
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  });
});

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

const pointsList = () => screen.getByRole("list", { name: "কোথায় নম্বর পেয়েছ, কোথায় কাটা গেছে" });
const savedMessages = () => JSON.parse(localStorage.getItem(STORE_KEYS.messages) ?? "[]");

describe("FeedbackScreen (08 Student Feedback)", () => {
  it("is a page of its own: a main landmark and the h1 প্রশ্ন ৩", () => {
    render(<FeedbackScreen />);
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^প্রশ্ন ৩$/);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("draws inside a phone frame when embedded: no main, no headings, nothing fixed or sticky", () => {
    const { container } = render(<FeedbackScreen embedded />);
    expect(screen.queryByRole("main")).toBeNull();
    expect(screen.queryAllByRole("heading")).toHaveLength(0);
    expect(screen.getByText("প্রশ্ন ৩")).toBeInTheDocument();
    expect(container.querySelector(".sticky, .fixed, [class*='dvh'], [class*='h-screen']")).toBeNull();
  });

  it("leads back to the result", () => {
    render(<FeedbackScreen question={5} />);
    const back = screen.getByRole("link", { name: "ফলাফলে ফিরে যাও" });
    expect(back).toHaveAttribute("href", "/student/");
  });

  it("shows question 3, its topic and the marks for it", () => {
    render(<FeedbackScreen />);
    expect(screen.getByText("নিউটনের গতির দ্বিতীয় সূত্র")).toBeInTheDocument();
    // The score pill; the red margin total on the answer sheet also reads ৩½.
    expect(screen.getByText("/ ৫").parentElement).toHaveTextContent("৩½/ ৫");
    expect(screen.getByText("মান ৫")).toBeInTheDocument();
    expect(screen.getByText(q3.questionBn)).toBeInTheDocument();
    expect(screen.getByText("পৃষ্ঠা ২ · চাপ দিলে বড় হবে")).toBeInTheDocument();
  });

  it("explains each rubric point of question 3: what was right, the marks, full or part marks", () => {
    render(<FeedbackScreen />);
    const rows = within(pointsList()).getAllByRole("listitem");
    expect(rows).toHaveLength(3);
    q3Rubric.forEach((point, i) => {
      const row = within(rows[i]);
      expect(row.getByText(point.titleBn)).toBeInTheDocument();
      expect(row.getByText(point.reasonBn)).toBeInTheDocument();
      expect(row.getByText(formatBanglaMark(point.awarded))).toBeInTheDocument();
      expect(row.getByText(`/${toBanglaDigits(point.max)}`)).toBeInTheDocument();
    });
    expect(within(rows[0]).getByText("পূর্ণ নম্বর")).toBeInTheDocument();
    expect(within(rows[1]).getByText("আংশিক নম্বর")).toBeInTheDocument();
    expect(within(rows[1]).getByText("½")).toBeInTheDocument();
    expect(within(rows[2]).getByText("আংশিক নম্বর")).toBeInTheDocument();
  });

  it("carries the teacher's comment and the thing to remember", () => {
    render(<FeedbackScreen />);
    expect(screen.getByText("শিরিন আক্তার")).toBeInTheDocument();
    expect(screen.getByText("তোমার শিক্ষকের মন্তব্য")).toBeInTheDocument();
    expect(screen.getByText(q3.feedbackBn)).toBeInTheDocument();
    expect(screen.getByText("পরের বার মনে রাখো")).toBeInTheDocument();
    expect(screen.getByText(q3.rememberBn)).toBeInTheDocument();
  });

  it.each(examQuestions.map((q) => [q.number, q] as const))("gives question %i its own page", (n, q) => {
    render(<FeedbackScreen question={n} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(`প্রশ্ন ${toBanglaDigits(n)}`);
    expect(screen.getByText(q.titleBn)).toBeInTheDocument();
    expect(screen.getByText(q.questionBn)).toBeInTheDocument();
    expect(screen.getByText(`মান ${toBanglaDigits(q.marks)}`)).toBeInTheDocument();
    expect(screen.getByText(q.feedbackBn)).toBeInTheDocument();
    expect(screen.getByText(q.rememberBn)).toBeInTheDocument();
    const rows = within(pointsList()).getAllByRole("listitem");
    expect(rows).toHaveLength(q.rubric.length);
    q.rubric.forEach((point, i) => {
      expect(within(rows[i]).getByText(point.titleBn)).toBeInTheDocument();
      expect(within(rows[i]).getByText(point.reasonBn)).toBeInTheDocument();
    });
    // Nusrat's answer, on every page it is written on.
    expect(screen.getAllByRole("figure")).toHaveLength(q.pages.length);
    for (const page of q.pages) {
      expect(screen.getByRole("figure", { name: `তোমার উত্তর, প্রশ্ন ${toBanglaDigits(n)}, পৃষ্ঠা ${toBanglaDigits(page)}` })).toBeInTheDocument();
    }
  });

  it("shows question 5: friction, ২½ of ৫ on page ৩", () => {
    render(<FeedbackScreen question={5} />);
    expect(screen.getByText("ঘর্ষণ ও এর প্রকারভেদ")).toBeInTheDocument();
    expect(screen.getByText("/ ৫").parentElement).toHaveTextContent("২½/ ৫");
    expect(screen.getByText("পৃষ্ঠা ৩ · চাপ দিলে বড় হবে")).toBeInTheDocument();
    const rows = within(pointsList()).getAllByRole("listitem");
    expect(within(rows[0]).getByText("পূর্ণ নম্বর")).toBeInTheDocument();
    expect(within(rows[1]).getByText("আংশিক নম্বর")).toBeInTheDocument();
    expect(within(rows[2]).getByText("½")).toBeInTheDocument();
  });

  it("says when a point got no marks at all", () => {
    render(<FeedbackScreen question={2} />);
    const rows = within(pointsList()).getAllByRole("listitem");
    expect(within(rows[2]).getByText("নম্বর পাওনি")).toBeInTheDocument();
    expect(within(rows[2]).getByText("০")).toBeInTheDocument();
  });

  it("shows both pages of question 4's answer", () => {
    render(<FeedbackScreen question={4} />);
    expect(screen.getByText("পৃষ্ঠা ২ ও ৩ · চাপ দিলে বড় হবে")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /বড় করে দেখো/ })).toHaveLength(2);
  });

  it("opens the whole answer page in a dialog and closes it again", async () => {
    render(<FeedbackScreen question={5} />);
    expect(screen.getAllByRole("figure")).toHaveLength(1);
    expect(screen.queryByRole("dialog")).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "তোমার উত্তরের পৃষ্ঠা ৩ বড় করে দেখো" }));
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled();
    const dialog = screen.getByRole("dialog", { name: "তোমার উত্তর · পৃষ্ঠা ৩" });
    expect(within(dialog).getByRole("figure")).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole("button", { name: "বন্ধ করো" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getAllByRole("figure")).toHaveLength(1);
  });

  it("forgets the page when the browser closes the dialog itself (Escape)", async () => {
    render(<FeedbackScreen />);
    await userEvent.click(screen.getByRole("button", { name: /বড় করে দেখো/ }));
    const dialog = screen.getByRole("dialog", { name: "তোমার উত্তর · পৃষ্ঠা ২" });
    act(() => (dialog as HTMLDialogElement).close());
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("leads to the practice set from question 3, whose topic it practises", () => {
    render(<FeedbackScreen />);
    const practice = screen.getByRole("link", { name: "এই বিষয়ে ৫টি প্রশ্ন অনুশীলন করো" });
    expect(practice).toHaveAttribute("href", "/student/practice/");
  });

  it("offers no practice set on another topic", () => {
    render(<FeedbackScreen question={5} />);
    expect(screen.queryByRole("link", { name: /অনুশীলন করো/ })).toBeNull();
  });

  it("steps to the previous and next question", () => {
    render(<FeedbackScreen question={5} />);
    const nav = screen.getByRole("navigation", { name: "অন্য প্রশ্ন" });
    const previous = within(nav).getByRole("link", { name: /আগের প্রশ্ন/ });
    const next = within(nav).getByRole("link", { name: /পরের প্রশ্ন/ });
    expect(previous).toHaveAttribute("href", "/student/questions/4/");
    expect(previous).toHaveAccessibleName(/প্রশ্ন ৪ · ভরবেগের অঙ্ক/);
    expect(next).toHaveAttribute("href", "/student/questions/6/");
    expect(next).toHaveAccessibleName(/প্রশ্ন ৬ · কাজ ও শক্তি/);
  });

  it("has no previous question before 1 and no next question after 6", () => {
    const { unmount } = render(<FeedbackScreen question={1} />);
    expect(screen.queryByRole("link", { name: /আগের প্রশ্ন/ })).toBeNull();
    expect(screen.getByRole("link", { name: /পরের প্রশ্ন/ })).toHaveAttribute("href", "/student/questions/2/");
    unmount();
    render(<FeedbackScreen question={6} />);
    expect(screen.getByRole("link", { name: /আগের প্রশ্ন/ })).toHaveAttribute("href", "/student/questions/5/");
    expect(screen.queryByRole("link", { name: /পরের প্রশ্ন/ })).toBeNull();
  });

  describe("asking the teacher", () => {
    it("keeps the question on this phone, says so honestly and sends nothing anywhere", async () => {
      const fetchSpy = vi.spyOn(globalThis, "fetch");
      const xhrSpy = vi.spyOn(XMLHttpRequest.prototype, "open");
      render(<FeedbackScreen question={5} />);

      const ask = screen.getByRole("button", { name: "নম্বর নিয়ে প্রশ্ন আছে? শিক্ষককে জানাও" });
      expect(ask).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByRole("textbox")).toBeNull();

      await userEvent.click(ask);
      expect(ask).toHaveAttribute("aria-expanded", "true");
      const box = screen.getByRole("textbox", { name: "শিক্ষককে তোমার প্রশ্ন লেখো" });
      await userEvent.type(box, "  আবর্ত ঘর্ষণের উদাহরণ কী হবে?  ");
      await userEvent.click(screen.getByRole("button", { name: "পাঠাও" }));

      const saved = savedMessages();
      expect(saved).toHaveLength(1);
      expect(saved[0]).toMatchObject({ question: 5, text: "আবর্ত ঘর্ষণের উদাহরণ কী হবে?" });
      expect(Number.isNaN(Date.parse(saved[0].sentAt))).toBe(false);

      const status = screen.getByRole("status");
      expect(status).toHaveTextContent("প্রশ্নটি এই ফোনে রাখা হলো");
      expect(status).toHaveTextContent("এই ডেমো কোনো বার্তা পাঠায় না");
      expect(within(status).getByRole("link", { name: "আমার প্রশ্নগুলো দেখো" })).toHaveAttribute("href", "/student/me/");
      expect(box).toHaveValue("");
      expect(fetchSpy).not.toHaveBeenCalled();
      expect(xhrSpy).not.toHaveBeenCalled();
    });

    it("adds to the questions already kept and ignores an empty one", async () => {
      localStorage.setItem(
        STORE_KEYS.messages,
        JSON.stringify([{ question: 3, text: "আগের প্রশ্ন", sentAt: "2026-12-04T14:40:00.000Z" }]),
      );
      render(<FeedbackScreen />);
      await userEvent.click(screen.getByRole("button", { name: /শিক্ষককে জানাও/ }));
      const box = screen.getByRole("textbox");
      await userEvent.type(box, "   ");
      await userEvent.click(screen.getByRole("button", { name: "পাঠাও" }));
      expect(savedMessages()).toHaveLength(1);
      expect(screen.getByRole("status")).toBeEmptyDOMElement();

      await userEvent.clear(box);
      await userEvent.type(box, "একক কেন লাগবে?");
      await userEvent.click(screen.getByRole("button", { name: "পাঠাও" }));
      expect(savedMessages().map((m: { question: number }) => m.question)).toEqual([3, 3]);
    });
  });

  it("keeps the English screen in English: the answer dialog and the saved question", async () => {
    localStorage.setItem(STORE_KEYS.settings, JSON.stringify({ language: "en" }));
    render(<FeedbackScreen question={4} />);
    expect(screen.getByText("Pages 2 and 3 · tap to enlarge")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "See page 3 of your answer larger" }));
    const dialog = screen.getByRole("dialog", { name: "Your answer · page 3" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Close" }));

    await userEvent.click(screen.getByRole("button", { name: "Questions about your marks? Tell your teacher" }));
    await userEvent.type(screen.getByRole("textbox", { name: "Write your question for your teacher" }), "Why no mark for Δp?");
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(screen.getByRole("status")).toHaveTextContent("Your question is kept on this phone");
    expect(screen.getByRole("status")).toHaveTextContent("This demo sends no messages");
    expect(screen.getByRole("link", { name: "See my questions" })).toHaveAttribute("href", "/student/me/");
    expect(savedMessages()[0]).toMatchObject({ question: 4, text: "Why no mark for Δp?" });
  });

  it("follows the remembered language: English words, rubric and comments", () => {
    localStorage.setItem(STORE_KEYS.settings, JSON.stringify({ language: "en" }));
    const q = examQuestion(1);
    const { container } = render(<FeedbackScreen question={1} />);
    expect(container.firstElementChild).toHaveAttribute("lang", "en");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Question 1$/);
    expect(screen.getByRole("link", { name: "Back to the result" })).toHaveAttribute("href", "/student/");
    expect(screen.getByText(q.questionEn)).toBeInTheDocument();
    expect(screen.getByText("Page 1 · tap to enlarge")).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Where you got marks and where you lost them" });
    expect(within(list).getByText(q.rubric[0].title)).toBeInTheDocument();
    expect(within(list).getAllByText("Same meaning as the model answer.")).toHaveLength(1);
    expect(within(list).getAllByText("Full marks")).toHaveLength(3);
    expect(screen.getByText(q.feedbackEn)).toBeInTheDocument();
    expect(screen.getByText(q.rememberEn)).toBeInTheDocument();
    expect(screen.getByRole("figure", { name: "Your answer to question 1, page 1" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Next question/ })).toHaveAccessibleName(/Question 2 · Acceleration from a graph/);
  });
});
