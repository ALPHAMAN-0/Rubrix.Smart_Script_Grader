import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { STORE_KEYS } from "@/lib/store-keys";
import { ProfileScreen } from "./ProfileScreen";

const store = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));
const at = (day: number, hours: number, minutes: number) => new Date(2026, 11, day, hours, minutes).toISOString();

beforeEach(() => localStorage.clear());

describe("ProfileScreen (16 Student Profile)", () => {
  it("is a page of its own with the h1 আমি and the me tab current", () => {
    render(<ProfileScreen />);
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^আমি$/);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    const nav = screen.getByRole("navigation", { name: "শিক্ষার্থীর মেনু" });
    expect(within(nav).getByRole("link", { name: "আমি" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "অনুশীলন" })).toHaveAttribute("href", "/student/practice/");
  });

  it("shows Nusrat's details", () => {
    render(<ProfileScreen />);
    expect(screen.getByText("নুসরাত জাহান")).toBeInTheDocument();
    expect(screen.getByText("রোল ১৭ · নবম শ্রেণি, শাখা খ")).toBeInTheDocument();
    expect(screen.getByText("Demo High School")).toBeInTheDocument();
  });

  it("charts her marks in the four exams this year, with the numbers as text", () => {
    render(<ProfileScreen />);
    expect(screen.getByRole("heading", { level: 2, name: "এ বছরের পরীক্ষা" })).toBeInTheDocument();
    const chart = screen.getByRole("list", { name: "এ বছরের পরীক্ষার নম্বর, ৩০-এর মধ্যে" });
    const bars = within(chart).getAllByRole("listitem");
    expect(bars).toHaveLength(4);
    expect(bars[0]).toHaveTextContent("ক্লাস টেস্ট ১: ১৮");
    expect(bars[1]).toHaveTextContent("অর্ধবার্ষিক: ২০");
    expect(bars[2]).toHaveTextContent("ক্লাস টেস্ট ২: ১৯");
    expect(bars[3]).toHaveTextContent("বার্ষিক: ২২");
    expect(screen.getByText("বার্ষিকে ২২, ক্লাস টেস্ট ২-এর চেয়ে ৩ বেশি")).toBeInTheDocument();
  });

  describe("practice", () => {
    it("invites her to start when she has not", () => {
      render(<ProfileScreen />);
      expect(screen.getByText("এখনো শুরু করোনি · ৫টি প্রশ্ন, সময় লাগবে প্রায় ১৫ মিনিট")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "অনুশীলন শুরু করো" })).toHaveAttribute("href", "/student/practice/");
    });

    it("shows how far she got", () => {
      store(STORE_KEYS.practice, { answers: { 1: "0", 2: "2" }, submitted: false });
      render(<ProfileScreen />);
      expect(screen.getByText("৫টির মধ্যে ২টির উত্তর দিয়েছ, এখনো মেলানো হয়নি")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "চালিয়ে যাও" })).toHaveAttribute("href", "/student/practice/");
    });

    it("shows her score once she checked her answers", () => {
      store(STORE_KEYS.practice, { answers: { 1: "0", 2: "0", 3: "1", 4: "10", 5: "2" }, submitted: true });
      render(<ProfileScreen />);
      expect(screen.getByText("নিউটনের গতিসূত্র")).toBeInTheDocument();
      expect(screen.getByText("৫টির মধ্যে ৪টি ঠিক · ৮০%")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /^আবার করো/ })).toHaveAttribute("href", "/student/practice/");
    });
  });

  describe("questions sent to the teacher", () => {
    it("says there are none yet, and that the demo keeps them on this phone", () => {
      render(<ProfileScreen />);
      expect(screen.getByRole("heading", { level: 2, name: "শিক্ষককে পাঠানো প্রশ্ন" })).toBeInTheDocument();
      expect(screen.getByText(/এখনো কোনো প্রশ্ন পাঠাওনি/)).toBeInTheDocument();
      expect(screen.getByText(/এই ডেমো কোনো বার্তা পাঠায় না/)).toBeInTheDocument();
    });

    it("lists them newest first with the question, the time and their honest status", () => {
      store(STORE_KEYS.messages, [
        { question: 3, text: "উদাহরণে আধা নম্বর কেন কাটা গেল?", sentAt: at(4, 20, 40) },
        { question: 5, text: "আবর্ত ঘর্ষণের উদাহরণ কী হবে?", sentAt: at(5, 10, 15) },
      ]);
      render(<ProfileScreen />);
      expect(screen.getByText("২টি প্রশ্ন")).toBeInTheDocument();
      const list = screen.getByRole("list", { name: "শিক্ষককে পাঠানো প্রশ্ন" });
      const items = within(list).getAllByRole("listitem");
      expect(items).toHaveLength(2);
      expect(within(items[0]).getByRole("link", { name: "প্রশ্ন ৫" })).toHaveAttribute("href", "/student/questions/5/");
      expect(within(items[0]).getByText("আবর্ত ঘর্ষণের উদাহরণ কী হবে?")).toBeInTheDocument();
      expect(within(items[0]).getByText("৫ ডিসেম্বর, সকাল ১০:১৫")).toBeInTheDocument();
      expect(within(items[0]).getByText("এই ফোনে রাখা আছে · পাঠানো হয়নি")).toBeInTheDocument();
      expect(within(items[1]).getByRole("link", { name: "প্রশ্ন ৩" })).toHaveAttribute("href", "/student/questions/3/");
      expect(within(items[1]).getByText("৪ ডিসেম্বর, রাত ৮:৪০")).toBeInTheDocument();
      expect(screen.queryByText(/এখনো কোনো প্রশ্ন পাঠাওনি/)).toBeNull();
    });
  });

  it("switches the language from the same toggle as the result, and remembers it", async () => {
    const { container } = render(<ProfileScreen />);
    const toggle = screen.getByRole("button", { name: "English" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(screen.getAllByRole("button", { name: "English" })).toHaveLength(1);

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(JSON.parse(localStorage.getItem(STORE_KEYS.settings)!)).toMatchObject({ language: "en" });
    expect(container.firstElementChild).toHaveAttribute("lang", "en");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Me$/);
    expect(screen.getByText("Roll 17 · Class 9, Section B")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "This year's exam marks, out of 30" })).toHaveTextContent("Class test 2: 19");
    expect(screen.getByText("Not started yet · 5 questions, about 15 minutes")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start practice" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign out" })).toHaveAttribute("href", "/signin/");

    await userEvent.click(toggle);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^আমি$/);
  });

  it("tells her story in English too: practice score and kept questions", () => {
    localStorage.setItem(STORE_KEYS.settings, JSON.stringify({ language: "en" }));
    store(STORE_KEYS.practice, { answers: { 1: "0", 2: "0", 3: "1", 4: "10", 5: "0" }, submitted: true });
    store(STORE_KEYS.messages, [{ question: 6, text: "Which energy?", sentAt: at(5, 9, 5) }]);
    render(<ProfileScreen />);
    expect(screen.getByText("22 in the Annual exam, 3 more than Class test 2")).toBeInTheDocument();
    expect(screen.getByText("5 of 5 right · 100%")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Do it again/ })).toHaveAttribute("href", "/student/practice/");
    expect(screen.getByText("1 question")).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Questions you sent to your teacher" });
    expect(within(list).getByRole("link", { name: "Question 6" })).toHaveAttribute("href", "/student/questions/6/");
    expect(within(list).getByText("5 December, 9:05 am")).toBeInTheDocument();
    expect(within(list).getByText("Kept on this phone · not sent")).toBeInTheDocument();
  });

  it("shows how far she got, in English", () => {
    localStorage.setItem(STORE_KEYS.settings, JSON.stringify({ language: "en" }));
    store(STORE_KEYS.practice, { answers: { 4: "10" }, submitted: false });
    store(STORE_KEYS.messages, [
      { question: 1, text: "a", sentAt: at(5, 9, 5) },
      { question: 2, text: "b", sentAt: at(5, 9, 6) },
    ]);
    render(<ProfileScreen />);
    expect(screen.getByText("You have answered 1 of 5, not checked yet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Carry on" })).toBeInTheDocument();
    expect(screen.getByText("2 questions")).toBeInTheDocument();
  });

  it("signs out to the sign-in page", () => {
    render(<ProfileScreen />);
    expect(screen.getByRole("link", { name: "সাইন আউট" })).toHaveAttribute("href", "/signin/");
  });
});
