import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { writeStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";
import { ReleaseScreen } from "./ReleaseScreen";

beforeEach(() => localStorage.clear());

const ALL_SIX = [1, 2, 3, 4, 5, 6];
const saved = () => JSON.parse(localStorage.getItem(STORE_KEYS.release) ?? "null");
const stats = () =>
  within(screen.getByRole("list", { name: "Section B scripts" }))
    .getAllByRole("listitem")
    .map((li) => li.textContent);
const check = (name: string) => screen.getByRole("listitem", { name });
const releaseButton = () => screen.getByRole("button", { name: /^Release results to \d+ students$/ });

describe("ReleaseScreen: before release", () => {
  it("is step 4 of the exam, with its own h1", () => {
    render(<ReleaseScreen />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Review & release$/);
    const crumbs = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(crumbs).getByRole("link", { name: "Exams & rubrics" })).toHaveAttribute("href", "/teacher/exams/");
    expect(within(crumbs).getByText("Annual exam, Section B")).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Continue review" })).toHaveAttribute("href", "/teacher/review/");
    const steps = within(screen.getByRole("navigation", { name: "Exam setup steps" })).getAllByRole("link");
    expect(steps[3]).toHaveAttribute("aria-current", "step");
    expect(steps.slice(0, 3).every((s) => s.textContent?.startsWith("Done:"))).toBe(true);
  });

  it("sums up the Section B scripts", () => {
    render(<ReleaseScreen />);
    expect(stats()).toEqual([
      "scripts uploaded42Section B, every student",
      "marked by Rubrix402 still being marked",
      "approved by you2662% of the class",
      "still to approve16Waiting in Review",
    ]);
  });

  it("counts Nusrat's script once all six of her questions are approved", () => {
    localStorage.setItem(STORE_KEYS.review, JSON.stringify({ marks: {}, approved: ALL_SIX, flagged: false }));
    render(<ReleaseScreen />);
    expect(stats()[2]).toBe("approved by you2764% of the class");
    expect(stats()[3]).toBe("still to approve15Waiting in Review");
    expect(releaseButton()).toHaveAccessibleName("Release results to 27 students");
  });

  it("does not count her script with five of six approved", () => {
    localStorage.setItem(STORE_KEYS.review, JSON.stringify({ marks: {}, approved: [1, 2, 3, 4, 5], flagged: false }));
    render(<ReleaseScreen />);
    expect(stats()[2]).toContain("26");
  });

  it("lists what is still open before release, honestly", () => {
    render(<ReleaseScreen />);
    expect(screen.getByRole("heading", { level: 2, name: "Before you release" })).toBeInTheDocument();
    const approved = check("All scripts approved");
    expect(approved).toHaveTextContent("26 of 42 approved. 16 are waiting for you in Review.");
    expect(approved).toHaveTextContent("16 left");
    expect(within(approved).getByRole("link", { name: "Open review" })).toHaveAttribute("href", "/teacher/review/");
    const feedback = check("Feedback drafted");
    expect(feedback).toHaveTextContent("Rubrix drafted feedback for the 40 scripts it marked. 2 scripts are still being marked.");
    expect(feedback).toHaveTextContent("40 of 42");
    const practice = check("Practice sets ready");
    expect(practice).toHaveTextContent("6 practice sets drafted from the marks lost. You have not checked them yet.");
    expect(practice).toHaveTextContent("Not checked");
    expect(within(practice).getByRole("link", { name: "Check practice sets" })).toHaveAttribute("href", "/teacher/analytics/practice/");
    for (const item of [approved, feedback, practice]) expect(item).toHaveTextContent("Still open:");
  });

  it("follows the practice sets the teacher checked", () => {
    localStorage.setItem(
      STORE_KEYS.practiceSets,
      JSON.stringify({ class: { status: "sent", sentAt: "2026-12-04T09:00:00.000Z", edits: {} }, "roll-9": { status: "approved", sentAt: null, edits: {} } }),
    );
    const { unmount } = render(<ReleaseScreen />);
    expect(check("Practice sets ready")).toHaveTextContent("2 of 6 practice sets approved. 4 still to check.");
    expect(check("Practice sets ready")).toHaveTextContent("2 of 6");
    unmount();

    const all = Object.fromEntries(
      ["roll-9", "roll-27", "roll-33", "roll-23", "roll-38", "class"].map((id) => [id, { status: "approved", sentAt: null, edits: {} }]),
    );
    localStorage.setItem(STORE_KEYS.practiceSets, JSON.stringify(all));
    render(<ReleaseScreen />);
    expect(check("Practice sets ready")).toHaveTextContent("All 6 practice sets are approved.");
    expect(check("Practice sets ready")).toHaveTextContent("Done:");
    expect(check("Practice sets ready")).toHaveTextContent("Ready");
  });

  it("releases the approved scripts now by default", () => {
    render(<ReleaseScreen />);
    expect(screen.getByRole("radio", { name: /Release approved scripts now/ })).toBeChecked();
    expect(screen.getByRole("radio", { name: /Wait until all 42 are approved/ })).not.toBeChecked();
    expect(screen.getByText("26 students see their results today. The other 16 stay hidden until you release again.")).toBeInTheDocument();
    expect(releaseButton()).toHaveAccessibleName("Release results to 26 students");
    expect(releaseButton()).toBeEnabled();
    expect(screen.getByText(/This demo sends nothing/)).toBeInTheDocument();
  });

  it("waits for every script when the teacher chooses to", async () => {
    render(<ReleaseScreen />);
    await userEvent.click(screen.getByRole("radio", { name: /Wait until all 42 are approved/ }));
    expect(releaseButton()).toHaveAccessibleName("Release results to 42 students");
    expect(releaseButton()).toBeDisabled();
    expect(releaseButton()).toHaveAccessibleDescription("Approve the other 16 scripts first, or release the approved ones now.");
    await userEvent.click(screen.getByRole("radio", { name: /Release approved scripts now/ }));
    expect(releaseButton()).toBeEnabled();
  });
});

describe("ReleaseScreen: releasing", () => {
  it("releases results in this browser only, then can undo it", async () => {
    render(<ReleaseScreen />);
    await userEvent.click(releaseButton());

    expect(saved()).toEqual({ released: true, releasedAt: expect.any(String), count: 26 });
    expect(Number.isNaN(Date.parse(saved().releasedAt))).toBe(false);
    const heading = screen.getByRole("heading", { level: 2, name: "Results released to 26 students" });
    expect(heading).toHaveFocus();
    expect(screen.getByText(/^Released at \d\d:\d\d on \w+day, \d{1,2} \w+\.$/)).toBeInTheDocument();
    expect(screen.getByText(/The other 16 stay hidden until you approve them and release again\./)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See what Nusrat sees" })).toHaveAttribute("href", "/student/");
    expect(screen.getByText(/Nothing was sent/)).toBeInTheDocument();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Undo release" }));
    expect(localStorage.getItem(STORE_KEYS.release)).toBeNull();
    expect(releaseButton()).toHaveFocus();
  });

  it("shows a release saved earlier, with its time", () => {
    const at = new Date(2026, 11, 4, 15, 5).toISOString();
    localStorage.setItem(STORE_KEYS.release, JSON.stringify({ released: true, releasedAt: at, count: 26 }));
    render(<ReleaseScreen />);
    expect(screen.getByRole("heading", { level: 2, name: "Results released to 26 students" })).not.toHaveFocus();
    expect(screen.getByText("Released at 15:05 on Friday, 4 December.")).toBeInTheDocument();
  });

  it("uses today's approvals for a release saved without a count or time", () => {
    localStorage.setItem(STORE_KEYS.release, JSON.stringify({ released: true, releasedAt: null }));
    render(<ReleaseScreen />);
    expect(screen.getByRole("heading", { level: 2, name: "Results released to 26 students" })).toBeInTheDocument();
    expect(screen.getByText("Released.")).toBeInTheDocument();
  });

  it("notices scripts approved after the release", () => {
    localStorage.setItem(STORE_KEYS.release, JSON.stringify({ released: true, releasedAt: null, count: 26 }));
    render(<ReleaseScreen />);
    act(() => writeStore(STORE_KEYS.review, { marks: {}, approved: ALL_SIX, flagged: false }));
    expect(screen.getByText("1 more script approved since. Undo and release again to include it.")).toBeInTheDocument();
  });

  it("says when everyone has their results", () => {
    localStorage.setItem(STORE_KEYS.release, JSON.stringify({ released: true, releasedAt: null, count: 42 }));
    render(<ReleaseScreen />);
    expect(screen.getByText("Every student can see their marks, the reason for every mark and their feedback now.")).toBeInTheDocument();
  });
});
