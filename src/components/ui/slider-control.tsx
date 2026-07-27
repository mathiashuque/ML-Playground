"use client";

import { useId } from "react";

interface SliderControlProps {
  label: string;
  description?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  helpText?: string;
  errorText?: string;
  formatValue?: (value: number) => string;
  onChange: (value: number) => void;
}

export function SliderControl({
  label,
  description,
  value,
  min,
  max,
  step = 1,
  disabled = false,
  helpText,
  errorText,
  formatValue,
  onChange,
}: SliderControlProps) {
  const id = useId();
  const descriptionId = description ? `${id}-description` : undefined;
  const helpId = helpText ? `${id}-help` : undefined;
  const errorId = errorText ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
        <span className="font-mono text-sm text-muted-foreground">
          {formatValue ? formatValue(value) : value}
        </span>
      </div>

      {description && (
        <p id={descriptionId} className="text-xs text-muted-foreground">
          {description}
        </p>
      )}

      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-describedby={
          [descriptionId, helpId, errorId].filter(Boolean).join(" ") || undefined
        }
        aria-invalid={errorText ? true : undefined}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-border accent-accent disabled:cursor-not-allowed disabled:opacity-50"
      />

      <div className="flex justify-between font-mono text-xs text-muted-foreground">
        <span>{formatValue ? formatValue(min) : min}</span>
        <span>{formatValue ? formatValue(max) : max}</span>
      </div>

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
