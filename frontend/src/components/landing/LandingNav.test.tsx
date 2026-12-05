import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LandingNav } from "./LandingNav";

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
    expect(within(panel!).getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/signin/");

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

  it("takes visitors to the Bangla page from the bar and from the phone menu", async () => {
    const user = userEvent.setup();
    render(<LandingNav />);
    const bangla = screen.getByRole("link", { name: "বাংলা" });
    expect(bangla).toHaveAttribute("href", "/bn/");
    expect(bangla).toHaveAttribute("lang", "bn");
    expect(bangla).toHaveAttribute("hreflang", "bn");
    expect(screen.queryByText(/শিগগিরই/)).toBeNull();

    const toggle = screen.getByRole("button", { name: "Menu" });
    await user.click(toggle);
    const menuPanel = document.getElementById(toggle.getAttribute("aria-controls")!)!;
    expect(within(menuPanel).getByRole("link", { name: "বাংলা" })).toHaveAttribute("href", "/bn/");
    expect(screen.queryByRole("button", { name: "বাংলা" })).toBeNull();
  });

  it("speaks Bangla on the Bangla page and leads back to English", async () => {
    const user = userEvent.setup();
    render(<LandingNav lang="bn" />);
    const nav = screen.getByRole("navigation", { name: "প্রধান" });
    const anchors = [
      ["কীভাবে কাজ করে", "#how"],
      ["শিক্ষকদের জন্য", "#teachers"],
      ["শিক্ষার্থীদের জন্য", "#students"],
      ["বাংলা", "#bangla"],
      ["প্রভাব", "#impact"],
    ] as const;
    for (const [name, href] of anchors) expect(within(nav).getByRole("link", { name })).toHaveAttribute("href", href);

    const english = screen.getByRole("link", { name: "English" });
    expect(english).toHaveAttribute("href", "/");
    expect(english).toHaveAttribute("lang", "en");
    expect(english).toHaveAttribute("hreflang", "en");
    expect(screen.getByRole("link", { name: "সাইন ইন" })).toHaveAttribute("href", "/signin/");
    expect(screen.getByRole("link", { name: "ডেমো দেখুন" })).toHaveAttribute("href", "/teacher/");

    const toggle = screen.getByRole("button", { name: "মেনু" });
    await user.click(toggle);
    const menuPanel = document.getElementById(toggle.getAttribute("aria-controls")!)!;
    const menu = within(menuPanel).getByRole("navigation", { name: "পাতার অংশ" });
    expect(within(menu).getByRole("link", { name: "প্রভাব" })).toHaveAttribute("href", "#impact");
    expect(within(menuPanel).getByRole("link", { name: "সাইন ইন" })).toHaveAttribute("href", "/signin/");
    expect(within(menuPanel).getByRole("link", { name: "English" })).toHaveAttribute("href", "/");
  });
});
