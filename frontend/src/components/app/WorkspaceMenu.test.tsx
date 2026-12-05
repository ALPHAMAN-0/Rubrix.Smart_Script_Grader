import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { writeStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";
import { WorkspaceMenu } from "./WorkspaceMenu";

beforeEach(() => localStorage.clear());

const trigger = () => screen.getByRole("button", { name: "Workspace: Demo High School" });

describe("WorkspaceMenu", () => {
  it("is a menu button that starts closed", () => {
    render(<WorkspaceMenu />);
    expect(trigger()).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("opens on click with the school checked and its classes as real links", async () => {
    const user = userEvent.setup();
    render(<WorkspaceMenu />);
    await user.click(trigger());
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    const menu = screen.getByRole("menu", { name: "Demo High School" });
    expect(within(menu).getByRole("menuitemradio", { name: /Demo High School/ })).toHaveAttribute("aria-checked", "true");
    expect(within(menu).getByRole("menuitemradio", { name: /Demo High School/ })).toHaveFocus();
    const item = (name: string) => within(menu).getByRole("menuitem", { name: new RegExp(`^${name}`) });
    expect(item("Class 9, Section B")).toHaveAttribute("href", "/teacher/students/");
    expect(item("Class 9, Section A")).toHaveAttribute("href", "/teacher/upload/");
    expect(item("Class 10, Section A")).toHaveAttribute("href", "/teacher/exams/");
    expect(item("Class 9, Section B")).toHaveAccessibleName("Class 9, Section B 42 students · Annual exam in review");
  });

  it("moves with the arrow keys, Home and End", async () => {
    const user = userEvent.setup();
    render(<WorkspaceMenu />);
    await user.click(trigger());
    const items = [...screen.getAllByRole("menuitemradio"), ...screen.getAllByRole("menuitem")];
    await user.keyboard("{ArrowDown}");
    expect(items[1]).toHaveFocus();
    await user.keyboard("{End}");
    expect(items[3]).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(items[0]).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(items[3]).toHaveFocus();
    await user.keyboard("{Home}");
    expect(items[0]).toHaveFocus();
  });

  it("opens from the keyboard and closes on Escape, back on the button", async () => {
    const user = userEvent.setup();
    render(<WorkspaceMenu />);
    trigger().focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menu")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("closes when the school is picked, on Tab and on a click outside", async () => {
    const user = userEvent.setup();
    render(
      <>
        <WorkspaceMenu />
        <button type="button">Outside</button>
      </>,
    );
    await user.click(trigger());
    await user.click(screen.getByRole("menuitemradio"));
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();

    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    await user.click(trigger());
    await user.tab();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    await user.click(trigger());
    await user.click(trigger());
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("closes after following a class link", async () => {
    const user = userEvent.setup();
    render(<WorkspaceMenu />);
    await user.click(trigger());
    const link = screen.getByRole("menuitem", { name: /^Class 10, Section A/ });
    link.addEventListener("click", (e) => e.preventDefault());
    await user.click(link);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("speaks Bangla when the interface language is Bangla", async () => {
    writeStore(STORE_KEYS.settings, { language: "bn" });
    const user = userEvent.setup();
    render(<WorkspaceMenu />);
    await user.click(screen.getByRole("button", { name: "কর্মক্ষেত্র: Demo High School" }));
    expect(screen.getByRole("menuitem", { name: /^নবম শ্রেণি, শাখা খ/ })).toHaveAttribute("href", "/teacher/students/");
    expect(screen.getByText("আপনার শ্রেণি")).toHaveAttribute("lang", "bn");
  });
});
