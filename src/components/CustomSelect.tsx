"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface CustomSelectOption {
  value: string;
  label: string;
  subLabel?: string;
  disabled?: boolean;
}

interface CustomSelectProps {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  options: CustomSelectOption[];
  onChange?: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  variant?: "form" | "pill";
  className?: string;
  disabled?: boolean;
}

export default function CustomSelect({
  id,
  name,
  value,
  defaultValue,
  options,
  onChange,
  placeholder = "Chọn một mục...",
  ariaLabel,
  variant = "form",
  className = "",
  disabled = false,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const [internalValue, setInternalValue] = useState(
    () => defaultValue ?? options[0]?.value ?? ""
  );
  const rootRef = useRef<HTMLDivElement | null>(null);

  const currentValue = value !== undefined ? value : internalValue;

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const selected = options.find((opt) => opt.value === currentValue);

  return (
    <div
      ref={rootRef}
      className={`custom-select${variant === "pill" ? " custom-select--pill" : ""}${open ? " is-open" : ""} ${className}`.trim()}
    >
      {name && <input type="hidden" name={name} value={currentValue} />}
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className="custom-select-trigger clickable"
        onClick={() => !disabled && setOpen((prev) => !prev)}
      >
        <span className="custom-select-label">
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          size={15}
          className="custom-select-chev"
          style={{
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform .22s ease",
          }}
        />
      </button>

      {open && (
        <div className="custom-select-menu" role="listbox" aria-label={ariaLabel || placeholder}>
          {options.map((opt) => {
            const isSelected = opt.value === currentValue;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={opt.disabled}
                className={`custom-select-option clickable${isSelected ? " is-selected" : ""}`}
                onClick={() => {
                  if (opt.disabled) return;
                  if (value === undefined) setInternalValue(opt.value);
                  onChange?.(opt.value);
                  setOpen(false);
                }}
              >
                <span style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: 0, textAlign: "left" }}>
                  <span style={{ fontWeight: isSelected ? 700 : 500, color: "var(--ink)", fontSize: "13.5px" }}>
                    {opt.label}
                  </span>
                  {opt.subLabel && (
                    <span style={{ fontSize: "11.5px", color: "var(--light-muted)" }}>
                      {opt.subLabel}
                    </span>
                  )}
                </span>
                {isSelected && <Check size={14} style={{ color: "var(--orange)", flexShrink: 0 }} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
