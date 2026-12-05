import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SignInScreen } from "./SignInScreen";

describe("SignInScreen", () => {
  it("has one h1 and its own main landmark", () => {
    render(<SignInScreen />);
    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent("Sign in to Rubrix");
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
  });

  it("offers two demo accounts: the teacher and the student", () => {
    render(<SignInScreen />);
    const choices = screen.getByRole("list", { name: "Demo accounts" });
    const links = within(choices).getAllByRole("link");
    expect(links).toHaveLength(2);

    const teacher = within(choices).getByRole("link", { name: /^Continue as teacher/ });
    expect(teacher).toHaveAttribute("href", "/teacher/");
    expect(teacher).toHaveTextContent("Shirin Akhter · Demo High School");

    const student = within(choices).getByRole("link", { name: /^Continue as student/ });
    expect(student).toHaveAttribute("href", "/student/");
    expect(student).toHaveTextContent("Nusrat Jahan, Roll 17");
  });

  it("says honestly that there are no accounts and nothing is sent", () => {
    render(<SignInScreen />);
    expect(
      screen.getByText("This demo has no accounts and no passwords. Nothing is sent anywhere: what you change stays in this browser."),
    ).toBeInTheDocument();
    expect(screen.getByText("Demo")).toBeInTheDocument();
  });

  it("never asks for credentials: no form, no inputs", () => {
    const { container } = render(<SignInScreen />);
    expect(container.querySelector("form, input, textarea, select")).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("leads home through the logo and the back link", () => {
    render(<SignInScreen />);
    expect(screen.getByRole("link", { name: "Rubrix home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/");
    expect(screen.getByText("Screens show sample data. All names are fictional.")).toBeInTheDocument();
  });
});
