"use client";

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterGroupProps {
  legend: string;
  name: string;
  options: FilterOption[];
  selectedValue: string;
  onChange: (value: string) => void;
}

export function FilterGroup({
  legend,
  name,
  options,
  selectedValue,
  onChange,
}: FilterGroupProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium text-foreground">{legend}</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={legend}>
        {options.map((option) => {
          const isSelected = option.value === selectedValue;

          return (
            <label
              key={option.value}
              className={`cursor-pointer border px-3 py-1.5 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--focus-ring) ${
                isSelected
                  ? "border-accent bg-accent font-semibold text-accent-foreground"
                  : "border-border-strong text-foreground hover:border-accent"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={isSelected}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span aria-hidden="true">{isSelected ? "✓ " : ""}</span>
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
