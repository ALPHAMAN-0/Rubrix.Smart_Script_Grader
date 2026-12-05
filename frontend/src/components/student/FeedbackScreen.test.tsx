import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { q3, q3Rubric } from "@/data/demo";
import { formatBanglaMark, toBanglaDigits } from "@/lib/marks";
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

afterEach(() => vi.restoreAllMocks());

const pointsList = () => screen.getByRole("list", { name: "কোথায় নম্বর পেয়েছ, কোথায় কাটা গেছে" });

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
    render(<FeedbackScreen />);
    const back = screen.getByRole("link", { name: "ফলাফলে ফিরে যাও" });
    expect(back).toHaveAttribute("href", "/student/");
  });

  it("shows the question, its topic and the marks for it", () => {
    render(<FeedbackScreen />);
    expect(screen.getByText("নিউটনের গতির দ্বিতীয় সূত্র")).toBeInTheDocument();
    // The score pill; the red margin total on the answer sheet also reads ৩½.
    expect(screen.getByText("/ ৫").parentElement).toHaveTextContent("৩½/ ৫");
    expect(screen.getByText("মান ৫")).toBeInTheDocument();
    expect(screen.getByText(q3.questionBn)).toBeInTheDocument();
    expect(screen.getByText("পৃষ্ঠা ২ · চাপ দিলে বড় হবে")).toBeInTheDocument();
  });

  it("explains each rubric point: what was right, the marks, full or part marks", () => {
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

  it("opens the whole answer page in a dialog and closes it again", async () => {
    render(<FeedbackScreen />);
    expect(screen.getAllByRole("figure")).toHaveLength(1);
    expect(screen.queryByRole("dialog")).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: /বড় করে দেখো/ }));
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled();
    const dialog = screen.getByRole("dialog", { name: "তোমার উত্তর · পৃষ্ঠা ২" });
    expect(within(dialog).getByRole("figure")).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole("button", { name: "বন্ধ করো" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getAllByRole("figure")).toHaveLength(1);
  });

  it("forgets the page when the browser closes the dialog itself (Escape)", async () => {
    render(<FeedbackScreen />);
    await userEvent.click(screen.getByRole("button", { name: /বড় করে দেখো/ }));
    const dialog = screen.getByRole("dialog");
    act(() => (dialog as HTMLDialogElement).close());
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("explains that the practice set is not part of this demo yet", async () => {
    render(<FeedbackScreen />);
    const practice = screen.getByRole("button", { name: "এই বিষয়ে ৫টি প্রশ্ন অনুশীলন করো" });
    expect(practice).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(practice);
    expect(practice).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/এই ডেমোতে/)).toBeInTheDocument();
    const covered = screen.getByRole("list", { name: /অনুশীলনে থাকবে/ });
    expect(within(covered).getAllByRole("listitem")).toHaveLength(3);
  });

  it("lets the student write to the teacher but sends nothing anywhere", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const xhrSpy = vi.spyOn(XMLHttpRequest.prototype, "open");
    render(<FeedbackScreen />);

    const ask = screen.getByRole("button", { name: "নম্বর নিয়ে প্রশ্ন আছে? শিক্ষককে জানাও" });
    expect(ask).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("textbox")).toBeNull();

    await userEvent.click(ask);
    expect(ask).toHaveAttribute("aria-expanded", "true");
    const box = screen.getByRole("textbox", { name: "শিক্ষককে তোমার প্রশ্ন লেখো" });
    await userEvent.type(box, "উদাহরণে আধা নম্বর কেন কাটা গেল?");
    await userEvent.click(screen.getByRole("button", { name: "পাঠাও" }));

    expect(screen.getByRole("status")).toHaveTextContent("এই ডেমো কোনো বার্তা পাঠায় না");
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhrSpy).not.toHaveBeenCalled();
  });
});
