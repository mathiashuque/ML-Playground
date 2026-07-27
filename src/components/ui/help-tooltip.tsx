"use client";

import { useId, useState } from "react";

/**
 * Accessible contextual help: toggled by click or keyboard (Enter/Space),
 * not hover-only, and dismissible with Escape so it never traps focus.
 */
export function HelpTooltip({ label, text }: { label: string; text: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setOpen(false);
          }
        }}
        onBlur={() => setOpen(false)}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-border-strong font-mono text-xs text-muted-foreground hover:border-accent hover:text-accent"
      >
        <span aria-hidden="true">?</span>
        <span className="sr-only">{label}</span>
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="absolute top-full left-1/2 z-10 mt-2 w-64 -translate-x-1/2 border border-border-strong bg-surface-raised p-3 text-xs leading-relaxed text-foreground shadow-sm"
        >
          {text}
        </span>
      )}
    </span>
  );
}
