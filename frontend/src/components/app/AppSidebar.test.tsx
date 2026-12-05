import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { usePathname } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";
import { AppShell } from "./AppShell";
import { AppSidebar } from "./AppSidebar";
import { FocusRail } from "./FocusRail";

const mockPath = (path: string) => vi.mocked(usePathname).mockReturnValue(path);

beforeEach(() => {
  localStorage.clear();
  document.documentElement.dataset.palette = "colorful";
});

describe("AppSidebar", () => {
  it("lists the teacher workspace sections", () => {
    mockPath("/teacher/");
    render(<AppSidebar />);
    const nav = screen.getByRole("navigation", { name: "Teacher workspace" });
    for (const name of ["Home", "Exams & rubrics", "Upload scripts", "Review", "Students", "Analytics"]) {
      expect(within(nav).getByRole("link", { name: new RegExp(`^${name}`) })).toBeInTheDocument();
    }
  });

  it("links Exams & rubrics and Students to their own screens", () => {
    mockPath("/teacher/");
    render(<AppSidebar />);
    expect(screen.getByRole("link", { name: "Exams & rubrics" })).toHaveAttribute("href", "/teacher/exams/");
    expect(screen.getByRole("link", { name: "Students" })).toHaveAttribute("href", "/teacher/students/");
  });

  it("marks the current page", () => {
    mockPath("/teacher/upload/");
    render(<AppSidebar />);
    expect(screen.getByRole("link", { name: "Upload scripts" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
  });

  it("keeps Exams & rubrics current on every exam page, and Students on the roster", () => {
    mockPath("/teacher/exams/new/");
    const { unmount } = render(<AppSidebar />);
    expect(screen.getByRole("link", { name: "Exams & rubrics" })).toHaveAttribute("aria-current", "page");
    unmount();
    mockPath("/teacher/students/");
    render(<AppSidebar />);
    expect(screen.getByRole("link", { name: "Students" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Analytics" })).not.toHaveAttribute("aria-current");
  });

  it("says how many scripts wait for review", () => {
    mockPath("/teacher/");
    render(<AppSidebar />);
    expect(screen.getByRole("link", { name: "Review, 14 scripts waiting" })).toBeInTheDocument();
  });

  it("shows the school and the signed-in teacher", () => {
    mockPath("/teacher/");
    render(<AppSidebar />);
    expect(screen.getByText("Demo High School")).toBeInTheDocument();
    expect(screen.getByText("Shirin Akhter")).toBeInTheDocument();
  });

  it("switches the interface language, and the sidebar speaks it", async () => {
    mockPath("/teacher/");
    render(<AppSidebar />);
    const bangla = screen.getByRole("button", { name: "বাংলা" });
    expect(bangla).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(bangla);
    expect(bangla).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "English" })).toHaveAttribute("aria-pressed", "false");
    expect(readStore(STORE_KEYS.settings, {})).toEqual({ language: "bn" });

    const nav = screen.getByRole("navigation", { name: "শিক্ষকের কর্মক্ষেত্র" });
    expect(within(nav).getByRole("link", { name: "হোম" })).toHaveAttribute("href", "/teacher/");
    expect(within(nav).getByRole("link", { name: "শিক্ষার্থী" })).toHaveAttribute("lang", "bn");
    expect(within(nav).getByRole("link", { name: "যাচাই, ১৪টি খাতা অপেক্ষায়" })).toBeInTheDocument();
    expect(screen.getByText("শিরিন আক্তার")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "English" }));
    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
  });

  it("opens Settings from the gear and gives focus back when it closes", async () => {
    const user = userEvent.setup();
    mockPath("/teacher/");
    render(<AppSidebar />);
    const gear = screen.getByRole("button", { name: "Settings" });
    expect(gear).toHaveAttribute("aria-haspopup", "dialog");
    await user.click(gear);
    const dialog = screen.getByRole("dialog", { name: "Settings" });

    await user.click(within(dialog).getByRole("button", { name: "বাংলা" }));
    expect(screen.getByRole("link", { name: "হোম" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "বাংলা" }).every((b) => b.getAttribute("aria-pressed") === "true")).toBe(true);

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "সেটিংস" })).toHaveFocus();
  });

  it("has a workspace switcher menu", async () => {
    const user = userEvent.setup();
    mockPath("/teacher/");
    render(<AppSidebar />);
    await user.click(screen.getByRole("button", { name: "Workspace: Demo High School" }));
    expect(screen.getByRole("menuitem", { name: /^Class 9, Section B/ })).toHaveAttribute("href", "/teacher/students/");
  });
});

describe("AppShell", () => {
  it("names the phone menu button in the interface language", async () => {
    const user = userEvent.setup();
    mockPath("/teacher/");
    render(
      <AppShell>
        <p>Page</p>
      </AppShell>,
    );
    const toggle = screen.getByRole("button", { name: "Open menu" });
    await user.click(toggle);
    expect(toggle).toHaveAccessibleName("Close menu");
    const banglas = screen.getAllByRole("button", { name: "বাংলা" });
    await user.click(banglas[banglas.length - 1]);
    expect(toggle).toHaveAccessibleName("মেনু বন্ধ করুন");
  });

  it("keeps the phone menu open when Escape closes a dialog opened from it", async () => {
    const user = userEvent.setup();
    mockPath("/teacher/");
    render(
      <AppShell>
        <p>Page</p>
      </AppShell>,
    );
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const gears = screen.getAllByRole("button", { name: "Settings" });
    await user.click(gears[gears.length - 1]);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");
  });
});

describe("FocusRail", () => {
  it("keeps every section reachable by an icon link with a name", () => {
    mockPath("/teacher/review/");
    render(<FocusRail />);
    const nav = screen.getByRole("navigation", { name: "Teacher workspace" });
    expect(within(nav).getAllByRole("link")).toHaveLength(6);
    expect(within(nav).getByRole("link", { name: /^Review/ })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Students" })).toHaveAttribute("href", "/teacher/students/");
  });
});

describe("review count", () => {
  it("drops by one once every question of Nusrat's script is approved", async () => {
    mockPath("/teacher/");
    const { writeStore } = await import("@/lib/store");
    writeStore(STORE_KEYS.review, { marks: {}, approved: [1, 2, 3, 4, 5, 6], flagged: false });
    render(<AppSidebar />);
    expect(screen.getByRole("link", { name: "Review, 13 scripts waiting" })).toBeInTheDocument();
    localStorage.clear();
  });

  it("follows approvals on the review rail too", async () => {
    mockPath("/teacher/review/");
    const { writeStore } = await import("@/lib/store");
    writeStore(STORE_KEYS.review, { marks: {}, approved: [1, 2, 3, 4, 5, 6], flagged: false });
    render(<FocusRail />);
    expect(screen.getByRole("link", { name: /Review, 13 scripts waiting/ })).toBeInTheDocument();
    localStorage.clear();
  });
});
