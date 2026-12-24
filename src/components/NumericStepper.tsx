"use client";

import React, { useState } from "react";

interface NumericStepperProps {
  id?: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  ariaLabel: string;
  disabled?: boolean;
  incDisabled?: boolean;
  decDisabled?: boolean;
  emptyAtZero?: boolean;
  emptyText?: string;
  firstStepFromZero?: number;
}

export default function NumericStepper({
  id,
  value,
  min = 0,
  max = 999,
  onChange,
  ariaLabel,
  disabled = false,
  incDisabled,
  decDisabled,
  emptyAtZero = false,
  emptyText = "—",
  firstStepFromZero = 1,
}: NumericStepperProps) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState("");

  const clamp = (n: number) => Math.max(min, Math.min(max, n));

  const displayValue = focused
    ? draft
    : emptyAtZero && value === 0
      ? ""
      : String(value);

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setFocused(true);
    setDraft(emptyAtZero && value === 0 ? "" : String(value));
    e.currentTarget.select();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^\d]/g, "");
    setDraft(raw);
    if (raw === "") {
      if (min === 0) onChange(0);
      return;
    }
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      onChange(clamp(parsed));
    }
  };

  const handleBlur = () => {
    setFocused(false);
    if (draft.trim() === "") {
      onChange(min);
      return;
    }
    const parsed = Number.parseInt(draft, 10);
    onChange(Number.isNaN(parsed) ? min : clamp(parsed));
  };

  const handleDec = () => {
    const next = clamp(value - 1);
    onChange(next);
    if (focused) setDraft(emptyAtZero && next === 0 ? "" : String(next));
  };

  const handleInc = () => {
    const next =
      emptyAtZero && value === 0 ? clamp(firstStepFromZero) : clamp(value + 1);
    onChange(next);
    if (focused) setDraft(String(next));
  };

  return (
    <div className="stepper">
      <button
        type="button"
        className="stepper-btn clickable"
        aria-label={`Giảm ${ariaLabel}`}
        disabled={disabled || (decDisabled ?? value <= min)}
        onClick={handleDec}
      >
        −
      </button>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        aria-label={ariaLabel}
        disabled={disabled}
        placeholder={emptyAtZero ? emptyText : undefined}
        className="stepper-input clickable"
        value={displayValue}
        onFocus={handleFocus}
        onChange={handleChange}
        onBlur={handleBlur}
      />
      <button
        type="button"
        className="stepper-btn clickable"
        aria-label={`Tăng ${ariaLabel}`}
        disabled={disabled || (incDisabled ?? value >= max)}
        onClick={handleInc}
      >
        +
      </button>
    </div>
  );
}
