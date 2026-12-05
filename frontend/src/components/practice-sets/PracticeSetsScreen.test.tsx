import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PracticePage, { metadata } from "@/app/teacher/(workspace)/analytics/practice/page";
import { STORE_KEYS } from "@/lib/store-keys";
import { PracticeSetsScreen } from "./PracticeSetsScreen";

const nav = vi.hoisted(() => ({ search: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/teacher/analytics/practice/",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(nav.search),
}));

beforeEach(() => {
  localStorage.clear();
  nav.search = "";
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 4, 14, 41));
});

afterEach(() => vi.useRealTimers());

const saved = () => JSON.parse(localStorage.getItem(STORE_KEYS.practiceSets) ?? "null");
const setList = () => screen.getByRole("navigation", { name: "Practice sets to check" });
const setButton = (name: RegExp) => within(setList()).getByRole("button", { name });
const detail = () => screen.getByRole("region", { name: /practice set/i });
/** The questions themselves, not the options listed inside them. */
const questions = () => {
  const list = screen.getByRole("list", { name: "Questions" });
  return within(list)
    .getAllByRole("listitem")
    .filter((item) => item.parentElement === list);
};

describe("Practice sets: page", () => {
  it("has one h1 and names the page", () => {
    render(<PracticePage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Practice sets$/);
    expect(metadata.title).toBe("Practice sets");
  });

  it("leads back to the students table on analytics", () => {
    render(<PracticeSetsScreen />);
    expect(screen.getByRole("link", { name: "Back to analytics" })).toHaveAttribute("href", "/teacher/analytics/#support");
  });
});

describe("Practice sets: the list", () => {
  it("has a set for each of the five students and one for the class, all drafts", () => {
    render(<PracticeSetsScreen />);
    const buttons = within(setList()).getAllByRole("button");
    expect(buttons).toHaveLength(6);
    expect(buttons[0]).toHaveTextContent("Tahmid Hasan");
    expect(buttons[0]).toHaveTextContent("Roll 09 · Newton's laws, Units");
    expect(buttons[2]).toHaveTextContent("Rashed Karim");
    expect(buttons[5]).toHaveTextContent("Class 9, Section B");
    expect(buttons[5]).toHaveTextContent("42 students · Newton's laws");
    for (const button of buttons) expect(button).toHaveTextContent("Draft");
    expect(screen.getByText("0 of 6 sets sent")).toBeInTheDocument();
  });

  it("opens Tahmid's set first, built from Newton's laws and Units", () => {
    render(<PracticeSetsScreen />);
    expect(setButton(/Tahmid Hasan/)).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("heading", { level: 2, name: "Tahmid Hasan's practice set" })).toBeInTheDocument();
    expect(screen.getByText("Roll 09 · 8 / 30 in the Annual exam · 5 questions on Newton's laws and Units · about 15 minutes")).toBeInTheDocument();
    const items = questions();
    expect(items).toHaveLength(5);
    expect(items[0]).toHaveTextContent("What is the SI unit of force?");
    expect(items[0]).toHaveTextContent("বলের এসআই একক কোনটি?");
    expect(within(items[0]).getByText("newton (N)").closest("li")).toHaveTextContent("right answer");
    expect(items[3]).toHaveTextContent("Units");
    expect(items[3]).toHaveTextContent("Which of these is a base SI unit?");
    expect(items[4]).toHaveTextContent("How many metres are there in 2.5 km?");
    expect(items[4]).toHaveTextContent("Answer: 2500 m");
    expect(items[4]).toHaveTextContent("Type a number");
  });

  it("switches to another student's set", async () => {
    const user = userEvent.setup();
    render(<PracticeSetsScreen />);
    await user.click(setButton(/Rashed Karim/));
    expect(setButton(/Rashed Karim/)).toHaveAttribute("aria-current", "true");
    expect(setButton(/Tahmid Hasan/)).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("heading", { level: 2, name: "Rashed Karim's practice set" })).toBeInTheDocument();
    const items = questions();
    expect(items[0]).toHaveTextContent("Which of these increases friction?");
    expect(items[3]).toHaveTextContent("What is the momentum of a 2 kg ball moving at 3 m/s?");
    expect(items[3]).toHaveTextContent("Answer: 6 kg m/s");
  });

  it("brings the chosen set into view on a phone, where it sits under the list", async () => {
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll as unknown as Element["scrollIntoView"];
    vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true })));
    try {
      const user = userEvent.setup();
      render(<PracticeSetsScreen />);
      await user.click(setButton(/Mitu Akter/));
      expect(scroll).toHaveBeenCalledWith({ block: "start" });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("opens the class set from ?set=class", () => {
    nav.search = "set=class";
    render(<PracticeSetsScreen />);
    expect(screen.getByRole("heading", { level: 2, name: "Practice set for Class 9, Section B" })).toBeInTheDocument();
    expect(screen.getByText("42 students · 5 questions on Newton's laws · about 15 minutes")).toBeInTheDocument();
    expect(questions()[4]).toHaveTextContent("By Newton's second law, in which direction does a body's momentum change?");
  });

  it("opens a student's set from ?set=roll-23 and ignores sets that do not exist", () => {
    nav.search = "set=roll-23";
    const { unmount } = render(<PracticeSetsScreen />);
    expect(screen.getByRole("heading", { level: 2, name: "Sadia Islam's practice set" })).toBeInTheDocument();
    unmount();
    nav.search = "set=roll-99";
    render(<PracticeSetsScreen />);
    expect(screen.getByRole("heading", { level: 2, name: "Tahmid Hasan's practice set" })).toBeInTheDocument();
  });
});

describe("Practice sets: approve and send", () => {
  it("sends a set only once it is approved, and remembers it", async () => {
    const user = userEvent.setup();
    render(<PracticeSetsScreen />);
    const send = within(detail()).getByRole("button", { name: "Send to Tahmid" });
    expect(send).toBeDisabled();
    expect(within(detail()).getByText(/Approve the set to send it/)).toBeInTheDocument();

    await user.click(within(detail()).getByRole("button", { name: "Approve" }));
    expect(setButton(/Tahmid Hasan/)).toHaveTextContent("Approved");
    expect(within(detail()).getByRole("button", { name: "Send to Tahmid" })).toBeEnabled();
    expect(saved()["roll-9"].status).toBe("approved");

    await user.click(within(detail()).getByRole("button", { name: "Send to Tahmid" }));
    expect(setButton(/Tahmid Hasan/)).toHaveTextContent("Sent");
    expect(within(detail()).getByText("Sent to Tahmid at 2:41 pm. In this demo nothing leaves this browser.")).toBeInTheDocument();
    expect(within(detail()).queryByRole("button", { name: /Edit/ })).not.toBeInTheDocument();
    expect(within(detail()).queryByRole("button", { name: /Send to/ })).not.toBeInTheDocument();
    expect(screen.getByText("1 of 6 sets sent")).toBeInTheDocument();
    expect(saved()["roll-9"]).toMatchObject({ status: "sent" });
  });

  it("sends the class set to the class", async () => {
    nav.search = "set=class";
    const user = userEvent.setup();
    render(<PracticeSetsScreen />);
    await user.click(within(detail()).getByRole("button", { name: "Approve" }));
    await user.click(within(detail()).getByRole("button", { name: "Send to the class" }));
    expect(saved().class.status).toBe("sent");
  });

  it("shows what was saved before", () => {
    localStorage.setItem(
      STORE_KEYS.practiceSets,
      JSON.stringify({
        "roll-27": { status: "approved", sentAt: null, edits: {} },
        "roll-23": { status: "sent", sentAt: new Date(2026, 11, 4, 9, 5).toISOString(), edits: {} },
        "roll-33": { status: "bogus" },
      }),
    );
    render(<PracticeSetsScreen />);
    expect(setButton(/Mitu Akter/)).toHaveTextContent("Approved");
    expect(setButton(/Sadia Islam/)).toHaveTextContent("Sent");
    expect(setButton(/Rashed Karim/)).toHaveTextContent("Draft");
    expect(screen.getByText("1 of 6 sets sent")).toBeInTheDocument();
  });
});

describe("Practice sets: edit a question", () => {
  it("rewrites a question in place, marks it edited and saves it", async () => {
    const user = userEvent.setup();
    render(<PracticeSetsScreen />);
    await user.click(within(questions()[1]).getByRole("button", { name: "Edit question 2" }));
    const english = screen.getByRole("textbox", { name: "Question in English" });
    const bangla = screen.getByRole("textbox", { name: "Question in Bangla" });
    expect(english).toHaveFocus();
    expect(english).toHaveValue("The same force pushes an empty cart and a loaded cart. Which one has the larger acceleration?");
    expect(bangla).toHaveAttribute("lang", "bn");

    await user.clear(english);
    await user.type(english, "Equal forces push an empty cart and a full cart. Which speeds up more?");
    await user.click(screen.getByRole("button", { name: "Save" }));

    const item = questions()[1];
    expect(item).toHaveTextContent("Equal forces push an empty cart and a full cart. Which speeds up more?");
    expect(item).toHaveTextContent("Edited by you");
    expect(within(item).getByRole("button", { name: "Edit question 2" })).toHaveFocus();
    expect(saved()["roll-9"].edits["2"].promptEn).toBe("Equal forces push an empty cart and a full cart. Which speeds up more?");
  });

  it("asks for the approval again after an approved set is edited", async () => {
    const user = userEvent.setup();
    render(<PracticeSetsScreen />);
    await user.click(within(detail()).getByRole("button", { name: "Approve" }));
    await user.click(within(questions()[0]).getByRole("button", { name: "Edit question 1" }));
    await user.type(screen.getByRole("textbox", { name: "Question in English" }), " Pick one.");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(setButton(/Tahmid Hasan/)).toHaveTextContent("Draft");
    expect(within(detail()).getByRole("button", { name: "Send to Tahmid" })).toBeDisabled();
  });

  it("keeps the old wording on cancel, and refuses an empty question", async () => {
    const user = userEvent.setup();
    render(<PracticeSetsScreen />);
    await user.click(within(questions()[0]).getByRole("button", { name: "Edit question 1" }));
    await user.clear(screen.getByRole("textbox", { name: "Question in English" }));
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Write the question in English and in Bangla.")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Question in English" })).toHaveAttribute("aria-invalid", "true");
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(questions()[0]).toHaveTextContent("What is the SI unit of force?");
    expect(saved()).toBeNull();
  });
});
