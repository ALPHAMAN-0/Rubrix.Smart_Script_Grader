import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ScriptSheet } from "./ScriptSheet";

describe("ScriptSheet", () => {
  it("is a named figure of the student's page", () => {
    render(<ScriptSheet />);
    expect(screen.getByRole("figure", { name: "Nusrat Jahan's answer to question 3, page 2" })).toBeInTheDocument();
  });

  it("keeps the handwriting as real text", () => {
    render(<ScriptSheet />);
    expect(screen.getByText("বস্তুর ভরবেগের পরিবর্তনের হার তার উপর প্রযুক্ত")).toBeInTheDocument();
  });

  it("shows the red-pen marks by default", () => {
    render(<ScriptSheet />);
    expect(screen.getByText("unit?")).toBeInTheDocument();
    expect(screen.getByText("and acceleration?")).toBeInTheDocument();
    expect(screen.getByText("3½")).toBeInTheDocument();
  });

  it("hides the red-pen marks when they are switched off", () => {
    render(<ScriptSheet showMarks={false} />);
    expect(screen.queryByText("unit?")).not.toBeInTheDocument();
    expect(screen.getByText("বস্তুর ভরবেগের পরিবর্তনের হার তার উপর প্রযুক্ত")).toBeInTheDocument();
  });

  it("can stop after the answer to question 3 for small previews", () => {
    render(<ScriptSheet lines="answer" />);
    expect(screen.queryByText("p = mv ; একক kg m/s")).not.toBeInTheDocument();
  });

  it("shows the next answer faded on the full page", () => {
    render(<ScriptSheet lines="page" />);
    expect(screen.getByText("p = mv ; একক kg m/s")).toBeInTheDocument();
  });

  it("flags the word Rubrix is unsure of, for the teacher", () => {
    render(<ScriptSheet />);
    expect(screen.getByTitle("Rubrix is not sure of this word")).toBeInTheDocument();
  });

  it("leaves the unsure-word flag out for students", () => {
    render(<ScriptSheet showDoubt={false} />);
    expect(screen.queryByTitle("Rubrix is not sure of this word")).not.toBeInTheDocument();
    expect(screen.getByText("unit?")).toBeInTheDocument();
  });

  it("writes the red marks in Bangla numerals on a Bangla page", () => {
    render(<ScriptSheet digits="bangla" label="তোমার উত্তর, পৃষ্ঠা ২" />);
    expect(screen.getByRole("figure", { name: "তোমার উত্তর, পৃষ্ঠা ২" })).toBeInTheDocument();
    expect(screen.getByText("৩½")).toBeInTheDocument();
    expect(screen.getByText("+২")).toBeInTheDocument();
    expect(screen.getByText("১")).toBeInTheDocument();
  });
});
