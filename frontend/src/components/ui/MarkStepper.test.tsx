import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MarkStepper } from "./MarkStepper";

describe("MarkStepper", () => {
  it("shows the mark and the maximum", () => {
    render(<MarkStepper label="States the law" value={2} max={2} onChange={() => {}} />);
    const group = screen.getByRole("group", { name: "Marks for States the law" });
    expect(group).toHaveTextContent("2");
    expect(screen.getByText("of 2")).toBeInTheDocument();
  });

  it("adds half a mark when half marks are allowed", async () => {
    const onChange = vi.fn();
    render(<MarkStepper label="Writes F = ma" value={0.5} max={1} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Add half a mark to Writes F = ma" }));
    expect(onChange).toHaveBeenCalledWith(1);
  });

  it("steps by whole marks when half marks are off", async () => {
    const onChange = vi.fn();
    render(<MarkStepper label="Q3" value={2} max={5} allowHalf={false} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Take a mark off Q3" }));
    expect(onChange).toHaveBeenCalledWith(1);
  });

  it("disables the buttons at either end", () => {
    const { rerender } = render(<MarkStepper label="P" value={0} max={2} onChange={() => {}} />);
    expect(screen.getByRole("button", { name: /off P/ })).toBeDisabled();
    rerender(<MarkStepper label="P" value={2} max={2} onChange={() => {}} />);
    expect(screen.getByRole("button", { name: /to P/ })).toBeDisabled();
  });

  it("announces the new value to screen readers", () => {
    render(<MarkStepper label="P" value={1.5} max={2} onChange={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent("1.5");
  });
});

describe("MarkStepper labels", () => {
  const bangla = {
    group: (label: string) => `${label}-এর নম্বর`,
    increase: (label: string) => `${label}: আধা নম্বর বাড়ান`,
    decrease: (label: string) => `${label}: আধা নম্বর কমান`,
    max: (max: number) => `পূর্ণমান ${max}`,
    value: (value: number) => (value === 1.5 ? "১.৫" : String(value)),
  };

  it("takes other words for its names, the maximum and the value, e.g. Bangla", async () => {
    const onChange = vi.fn();
    render(<MarkStepper label="সূত্র" value={1.5} max={2} onChange={onChange} labels={bangla} />);
    expect(screen.getByRole("group", { name: "সূত্র-এর নম্বর" })).toHaveTextContent("১.৫");
    expect(screen.getByText("পূর্ণমান 2")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "সূত্র: আধা নম্বর বাড়ান" }));
    expect(onChange).toHaveBeenCalledWith(2);
    await userEvent.click(screen.getByRole("button", { name: "সূত্র: আধা নম্বর কমান" }));
    expect(onChange).toHaveBeenCalledWith(1);
  });

  it("keeps the English defaults for labels it is not given", () => {
    render(<MarkStepper label="P" value={1} max={2} onChange={() => {}} labels={{ max: (max) => `out of ${max}` }} />);
    expect(screen.getByText("out of 2")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Marks for P" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add half a mark to P" })).toBeInTheDocument();
  });
});
