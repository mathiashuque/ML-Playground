"use client";

import { useId } from "react";

interface NumberFieldProps {
  label: string;
  description?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  helpText?: string;
  errorText?: string;
  onChange: (value: number) => void;
}

export function NumberField({
  label,
  description,
  value,
  min,
  max,
  step = 1,
  disabled = false,
  helpText,
  errorText,
  onChange,
}: NumberFieldProps) {
  const id = useId();
  const descriptionId = description ? `${id}-description` : undefined;
  const helpId = helpText ? `${id}-help` : undefined;
  const errorId = errorText ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>

      {description && (
        <p id={descriptionId} className="text-xs text-muted-foreground">
          {description}
        </p>
      )}

      <input
        id={id}
        type="number"
        inputMode="decimal"
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        aria-describedby={
          [descriptionId, helpId, errorId].filter(Boolean).join(" ") || undefined
        }
        aria-invalid={errorText ? true : undefined}
        onChange={(event) => {
          const nextValue = event.target.valueAsNumber;
          if (!Number.isNaN(nextValue)) {
            onChange(nextValue);
          }
        }}
        className="w-32 border border-border-strong bg-surface px-3 py-2 font-mono text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-50"
      />

      {helpText && (
        <p id={helpId} className="text-xs text-muted-foreground">
          {helpText}
        </p>
      )}
      {errorText && (
        <p id={errorId} className="text-xs text-danger">
          {errorText}
        </p>
      )}
    </div>
  );
}
