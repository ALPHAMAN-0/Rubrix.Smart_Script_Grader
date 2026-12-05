import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { newtonPracticeSet, type ChoicePracticeQuestion } from "@/data/practice";
import { STORE_KEYS } from "@/lib/store-keys";
import { PracticeScreen } from "./PracticeScreen";

const choice = (id: number) => newtonPracticeSet.find((q) => q.id === id) as ChoicePracticeQuestion;
const group = (id: number) => screen.getByRole("radiogroup", { name: new RegExp(escape(choice(id).promptBn)) });
const option = (id: number, index: number) => within(group(id)).getByRole("radio", { name: new RegExp(escape(choice(id).options[index].bn)) });
const numberBox = () => screen.getByRole("textbox", { name: "তোমার উত্তর (নিউটনে)" });
const card = (id: number) => screen.getByRole("listitem", { name: new RegExp(`^প্রশ্ন ${"০১২৩৪৫"[id]} / ৫`) });
const saved = () => JSON.parse(localStorage.getItem(STORE_KEYS.practice) ?? "null");

function escape(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

beforeEach(() => localStorage.clear());

describe("PracticeScreen (15 Student Practice)", () => {
  it("is a page of its own with the h1 অনুশীলন and the practice tab current", () => {
    render(<PracticeScreen />);
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^অনুশীলন$/);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    const nav = screen.getByRole("navigation", { name: "শিক্ষার্থীর মেনু" });
    expect(within(nav).getByRole("link", { name: "অনুশীলন" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "ফলাফল" })).not.toHaveAttribute("aria-current");
  });

  it("says who sent the set, what it covers and how long it takes", () => {
    render(<PracticeScreen />);
    expect(screen.getByText("শিরিন ম্যাডাম পাঠিয়েছেন")).toBeInTheDocument();
    expect(screen.getByText("নিউটনের গতিসূত্র: ৫টি অনুশীলনী প্রশ্ন · সময় লাগবে প্রায় ১৫ মিনিট")).toBeInTheDocument();
    expect(screen.getByText("৫টির মধ্যে ০টির উত্তর দিয়েছ")).toBeInTheDocument();
  });

  it("asks the five questions: four with choices, one with a number", () => {
    render(<PracticeScreen />);
    expect(screen.getAllByRole("radiogroup")).toHaveLength(4);
    for (const q of newtonPracticeSet) {
      if (q.kind !== "choice") continue;
      const radios = within(group(q.id)).getAllByRole("radio");
      expect(radios).toHaveLength(4);
      radios.forEach((radio) => expect(radio).not.toBeChecked());
    }
    expect(numberBox()).toHaveValue("");
    expect(screen.getByText(choice(2).promptBn)).toBeInTheDocument();
  });

  it("remembers each answer on this phone as it is given", async () => {
    const { unmount } = render(<PracticeScreen />);
    await userEvent.click(option(1, 0));
    expect(option(1, 0)).toBeChecked();
    await userEvent.type(numberBox(), "১০");
    expect(screen.getByText("৫টির মধ্যে ২টির উত্তর দিয়েছ")).toBeInTheDocument();
    expect(saved()).toEqual({ answers: { 1: "0", 4: "১০" }, submitted: false });

    unmount();
    render(<PracticeScreen />);
    expect(option(1, 0)).toBeChecked();
    expect(numberBox()).toHaveValue("১০");
  });

  it("checks the answers, explains each one and gives the score", async () => {
    render(<PracticeScreen />);
    await userEvent.click(option(1, 0)); // right
    await userEvent.click(option(2, 2)); // wrong: the empty cart is right
    await userEvent.type(numberBox(), "10 N"); // right
    await userEvent.click(screen.getByRole("button", { name: "উত্তর মিলিয়ে দেখো" }));

    expect(saved()).toMatchObject({ submitted: true });
    const score = screen.getByRole("region", { name: "তোমার স্কোর" });
    expect(within(score).getByText("২")).toBeInTheDocument();
    expect(within(score).getByText("/ ৫")).toBeInTheDocument();
    expect(within(score).getByText("৪০%")).toBeInTheDocument();
    expect(within(score).getByText("৫টির মধ্যে ২টি ঠিক। ভুল প্রশ্নের ব্যাখ্যা নিচে পড়ে আবার চেষ্টা করো।")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "তোমার স্কোর" })).toHaveFocus();

    expect(within(card(1)).getByText("ঠিক উত্তর", { selector: "p" })).toBeInTheDocument();
    expect(within(card(1)).getByText(choice(1).explanationBn)).toBeInTheDocument();
    expect(within(card(2)).getByText("ঠিক হয়নি · সঠিক উত্তর: খালি ঠেলাগাড়িটির")).toBeInTheDocument();
    expect(within(card(2)).getByText(choice(2).explanationBn)).toBeInTheDocument();
    expect(within(card(3)).getByText("উত্তর দাওনি · সঠিক উত্তর: শুধু ওজন")).toBeInTheDocument();
    expect(within(card(4)).getByText("ঠিক উত্তর", { selector: "p" })).toBeInTheDocument();
    expect(within(card(5)).getByText("উত্তর দাওনি · সঠিক উত্তর: বল যেদিকে ক্রিয়া করে সেদিকে")).toBeInTheDocument();

    // Answers are locked until the student tries again.
    expect(option(1, 1)).toBeDisabled();
    expect(numberBox()).toHaveAttribute("readonly");
    expect(screen.queryByRole("button", { name: "উত্তর মিলিয়ে দেখো" })).toBeNull();
    expect(screen.getByRole("link", { name: "ফলাফলে ফিরে যাও" })).toHaveAttribute("href", "/student/");
  });

  it("names the right answer of a wrong number", async () => {
    render(<PracticeScreen />);
    await userEvent.type(numberBox(), "7");
    await userEvent.click(screen.getByRole("button", { name: "উত্তর মিলিয়ে দেখো" }));
    expect(within(card(4)).getByText("ঠিক হয়নি · সঠিক উত্তর: ১০ N")).toBeInTheDocument();
  });

  it("praises a full score", async () => {
    localStorage.setItem(
      STORE_KEYS.practice,
      JSON.stringify({ answers: { 1: "0", 2: "0", 3: "1", 4: "10", 5: "0" }, submitted: true }),
    );
    render(<PracticeScreen />);
    expect(screen.getByText("৫টির মধ্যে ৫টিই ঠিক। খুব ভালো!")).toBeInTheDocument();
    expect(screen.getByText("১০০%")).toBeInTheDocument();
  });

  it("starts again from empty answers", async () => {
    localStorage.setItem(STORE_KEYS.practice, JSON.stringify({ answers: { 1: "1", 4: "3" }, submitted: true }));
    render(<PracticeScreen />);
    expect(screen.getByRole("region", { name: "তোমার স্কোর" })).toBeInTheDocument();
    expect(option(1, 1)).toBeChecked();

    await userEvent.click(screen.getByRole("button", { name: "আবার চেষ্টা করো" }));
    expect(saved()).toEqual({ answers: {}, submitted: false });
    expect(screen.queryByRole("region", { name: "তোমার স্কোর" })).toBeNull();
    expect(option(1, 1)).not.toBeChecked();
    expect(option(1, 1)).toBeEnabled();
    expect(numberBox()).toHaveValue("");
    expect(option(1, 0)).toHaveFocus();
  });

  it("follows the remembered language", async () => {
    localStorage.setItem(STORE_KEYS.settings, JSON.stringify({ language: "en" }));
    render(<PracticeScreen />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Practice$/);
    expect(screen.getByRole("radiogroup", { name: /What is the SI unit of force\?/ })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "newton (N)" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Your answer (in newtons)" })).toBeInTheDocument();
    expect(screen.getByText("You have answered 0 of 5")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Check my answers" }));
    expect(screen.getByRole("region", { name: "Your score" })).toHaveTextContent("0/ 5");
    expect(screen.getAllByText(/^Not answered · Right answer:/)).toHaveLength(5);
    expect(screen.getByRole("link", { name: "Practice" })).toHaveAttribute("aria-current", "page");
  });

  it("praises a full score in English", () => {
    localStorage.setItem(STORE_KEYS.settings, JSON.stringify({ language: "en" }));
    localStorage.setItem(
      STORE_KEYS.practice,
      JSON.stringify({ answers: { 1: "0", 2: "0", 3: "1", 4: "10", 5: "0" }, submitted: true }),
    );
    render(<PracticeScreen />);
    expect(screen.getByText("All 5 right. Well done!")).toBeInTheDocument();
    expect(screen.getAllByText("Right answer", { selector: "p" })).toHaveLength(5);
  });

  it("forgets an answer that is wiped out", async () => {
    render(<PracticeScreen />);
    await userEvent.type(numberBox(), "9");
    await userEvent.clear(numberBox());
    expect(saved()).toEqual({ answers: {}, submitted: false });
  });

  it("switches language from its own toggle", async () => {
    render(<PracticeScreen />);
    await userEvent.click(screen.getByRole("button", { name: "English" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Practice");
  });
});
