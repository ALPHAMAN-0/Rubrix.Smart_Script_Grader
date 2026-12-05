import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LandingNav } from "./LandingNav";

const COMING_SOON = "বাংলা সংস্করণ শিগগিরই আসছে।";

describe("LandingNav", () => {
  it("shows the logo, the section anchors and the demo button", () => {
    render(<LandingNav />);
    expect(screen.getByRole("link", { name: "Rubrix home" })).toHaveAttribute("href", "/");
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getAllByRole("link")).toHaveLength(5);
    expect(screen.getByRole("link", { name: "Try the demo" })).toHaveAttribute("href", "/teacher/");
  });

  it("opens and closes the phone menu with aria-expanded", async () => {
    const user = userEvent.setup();
    render(<LandingNav />);
    const toggle = screen.getByRole("button", { name: "Menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("navigation", { name: "Sections" })).toBeNull();

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const menu = screen.getByRole("navigation", { name: "Sections" });
    const panel = document.getElementById(toggle.getAttribute("aria-controls")!);
    expect(panel).toContainElement(menu);
    expect(within(menu).getByRole("link", { name: "How it works" })).toHaveAttribute("href", "#how");
    expect(within(menu).getByRole("link", { name: "For teachers" })).toHaveAttribute("href", "#teachers");
    expect(within(menu).getByRole("link", { name: "For students" })).toHaveAttribute("href", "#students");
    expect(within(menu).getByRole("link", { name: "Bangla" })).toHaveAttribute("href", "#bangla");
    expect(within(menu).getByRole("link", { name: "Impact" })).toHaveAttribute("href", "#impact");
    expect(within(panel!).getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/teacher/");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("navigation", { name: "Sections" })).toBeNull();
  });

  it("closes the menu when an anchor is chosen", async () => {
    const user = userEvent.setup();
    render(<LandingNav />);
    const toggle = screen.getByRole("button", { name: "Menu" });
    await user.click(toggle);
    await user.click(within(screen.getByRole("navigation", { name: "Sections" })).getByRole("link", { name: "Impact" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("closes the menu with Escape and gives focus back to the menu button", async () => {
    const user = userEvent.setup();
    render(<LandingNav />);
    const toggle = screen.getByRole("button", { name: "Menu" });
    await user.click(toggle);
    await user.keyboard("a");
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("says honestly that the Bangla page is still to come", async () => {
    const user = userEvent.setup();
    render(<LandingNav />);
    const bangla = screen.getByRole("button", { name: "বাংলা" });
    expect(bangla).toHaveAttribute("aria-pressed", "false");
    expect(bangla).toHaveAttribute("lang", "bn");
    expect(screen.queryByText(COMING_SOON)).toBeNull();

    await user.click(bangla);
    expect(bangla).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(COMING_SOON)).toHaveAttribute("lang", "bn");

    await user.click(bangla);
    expect(bangla).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByText(COMING_SOON)).toBeNull();
  });

  it("offers the same Bangla toggle inside the phone menu", async () => {
    const user = userEvent.setup();
    render(<LandingNav />);
    const toggle = screen.getByRole("button", { name: "Menu" });
    await user.click(toggle);
    const menuPanel = document.getElementById(toggle.getAttribute("aria-controls")!)!;
    const bangla = within(menuPanel).getByRole("button", { name: "বাংলা" });
    await user.click(bangla);
    expect(bangla).toHaveAttribute("aria-pressed", "true");
    expect(within(menuPanel).getByText(COMING_SOON)).toBeInTheDocument();
  });
});
