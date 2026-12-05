"use client";

import { useId, useState, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

interface NumberFieldProps extends Omit<ComponentPropsWithoutRef<"input">, "value" | "onChange" | "min" | "max" | "type"> {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  /** Shown under the field, and read with it, while what is typed is out of range. */
  invalidMessage?: string;
}

/**
 * A whole-number field that only passes on numbers in range. While the teacher types,
 * it shows what they typed (an empty field, a number too big); on leaving the field it
 * goes back to the last good number.
 */
export function NumberField({
  value,
  min,
  max,
  onChange,
  invalidMessage,
  className,
  onFocus,
  onBlur,
  "aria-describedby": describedBy,
  ...rest
}: NumberFieldProps) {
  const errorId = useId();
  const [text, setText] = useState(String(value));
  const [editing, setEditing] = useState(false);
  const shown = editing ? text : String(value);
  const n = Number(shown);
  const valid = shown !== "" && Number.isInteger(n) && n >= min && n <= max;

  const showError = !valid && !!invalidMessage;

  return (
    <>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={shown}
        aria-invalid={valid ? undefined : true}
        aria-describedby={[describedBy, showError ? errorId : null].filter(Boolean).join(" ") || undefined}
        onFocus={(e) => {
          setText(String(value));
          setEditing(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setEditing(false);
          onBlur?.(e);
        }}
        onChange={(e) => {
          const next = e.target.value;
          setText(next);
          setEditing(true);
          const v = Number(next);
          if (next !== "" && Number.isInteger(v) && v >= min && v <= max) onChange(v);
        }}
        className={cn(
          "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
          "aria-invalid:ring-[1.5px] aria-invalid:ring-pen",
          className,
        )}
        {...rest}
      />
      {showError && (
        <p id={errorId} className="text-xs leading-4 font-medium text-pen-text">
          {invalidMessage}
        </p>
      )}
    </>
  );
}
