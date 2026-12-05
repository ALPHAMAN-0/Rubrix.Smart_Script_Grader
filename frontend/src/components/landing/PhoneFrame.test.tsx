import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PhoneFrame } from "./PhoneFrame";

describe("PhoneFrame", () => {
  it("names the phone for screen readers and hides the screen inside it", () => {
    render(
      <PhoneFrame label="Phone showing a test screen">
        <button type="button">Inside the phone</button>
      </PhoneFrame>,
    );
    const phone = screen.getByRole("figure", { name: "Phone showing a test screen" });
    const screenEl = phone.querySelector("[aria-hidden='true']");
    expect(screenEl).toHaveAttribute("inert");
    expect(screenEl).toHaveTextContent("9:41");
    expect(screen.queryByRole("button", { name: "Inside the phone" })).toBeNull();
  });
});
