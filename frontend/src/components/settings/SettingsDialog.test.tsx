import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readStore, writeStore } from "@/lib/store";
import { STORE_KEYS } from "@/lib/store-keys";
import { SettingsDialog } from "./SettingsDialog";

beforeEach(() => {
  localStorage.clear();
  document.documentElement.dataset.palette = "colorful";
});

describe("SettingsDialog", () => {
  it("is a dialog named Settings that says where settings live", () => {
    render(<SettingsDialog onClose={() => {}} />);
    const dialog = screen.getByRole("dialog", { name: "Settings" });
    expect(within(dialog).getByText("Saved in this browser only. Nothing is sent anywhere.")).toBeInTheDocument();
    expect(within(dialog).getByText(/Changes the sidebar and the phone menu/)).toBeInTheDocument();
  });

  it("switches the interface language and saves it", async () => {
    const user = userEvent.setup();
    render(<SettingsDialog onClose={() => {}} />);
    const group = screen.getByRole("group", { name: "Interface language" });
    await user.click(within(group).getByRole("button", { name: "বাংলা" }));
    expect(within(group).getByRole("button", { name: "বাংলা" })).toHaveAttribute("aria-pressed", "true");
    expect(readStore(STORE_KEYS.settings, {})).toEqual({ language: "bn" });
  });

  it("switches the colour palette for the whole app", async () => {
    const user = userEvent.setup();
    render(<SettingsDialog onClose={() => {}} />);
    const group = screen.getByRole("group", { name: "Colour palette" });
    const classic = within(group).getByRole("button", { name: /^Classic/ });
    expect(within(group).getByRole("button", { name: /^Colorful/ })).toHaveAttribute("aria-pressed", "true");
    await user.click(classic);
    expect(classic).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.dataset.palette).toBe("classic");
    expect(readStore(STORE_KEYS.settings, {})).toEqual({ palette: "classic" });
  });

  it("resets the demo only after a confirm step inside the dialog", async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, "confirm");
    writeStore(STORE_KEYS.review, { approved: [1, 2] });
    writeStore(STORE_KEYS.settings, { palette: "classic", language: "bn" });
    document.documentElement.dataset.palette = "classic";
    localStorage.setItem("not-ours", "keep");
    render(<SettingsDialog onClose={() => {}} />);

    await user.click(screen.getByRole("button", { name: "Reset demo" }));
    expect(screen.getByText("Reset the demo?")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByText("Reset the demo?")).not.toBeInTheDocument();
    expect(localStorage.getItem(STORE_KEYS.review)).not.toBeNull();
    expect(screen.getByRole("button", { name: "Reset demo" })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Reset demo" }));
    await user.click(screen.getByRole("button", { name: "Yes, reset demo" }));
    expect(localStorage.getItem(STORE_KEYS.review)).toBeNull();
    expect(localStorage.getItem(STORE_KEYS.settings)).toBeNull();
    expect(localStorage.getItem("not-ours")).toBe("keep");
    expect(document.documentElement.dataset.palette).toBe("colorful");
    expect(screen.getByRole("status")).toHaveTextContent("Demo reset. Everything is back to the start.");
    expect(confirmSpy).not.toHaveBeenCalled();
  });

  it("closes with Done", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<SettingsDialog onClose={onClose} />);
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(onClose).toHaveBeenCalled();
  });
});
