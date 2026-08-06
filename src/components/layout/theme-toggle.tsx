"use client";

import { useSyncExternalStore } from "react";
import {
  getThemeServerSnapshot,
  getThemeSnapshot,
  setThemePreference,
  subscribeToTheme,
  THEMES,
  type Theme,
} from "@/lib/theme";

const THEME_LABELS: Record<Theme, string> = {
  light: "Claro",
  dark: "Oscuro",
  system: "Sistema",
};

/**
 * Three-way theme override (light/dark/system), visible in the header.
 * `useSyncExternalStore` reads the current preference from localStorage
 * (the actual external source of truth) with "system" as the SSR/hydration
 * snapshot, so server and client markup match on the first render — no
 * effect-driven setState, no hydration mismatch. Only which of these three
 * buttons looks pressed depends on that first-render snapshot; the page's
 * actual colors never flash the wrong theme, because `ThemeInitScript` set
 * `data-theme` on `<html>` synchronously before first paint.
 */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getThemeServerSnapshot);

  return (
    <div
      role="group"
      aria-label="Tema del sitio"
      className="flex border border-border-strong text-xs"
    >
      {THEMES.map((option) => {
        const isSelected = option === theme;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={isSelected}
            onClick={() => setThemePreference(option)}
            className={`px-2 py-1 ${
              isSelected
                ? "bg-accent font-semibold text-accent-foreground"
                : "text-foreground hover:bg-surface-raised"
            }`}
          >
            {THEME_LABELS[option]}
          </button>
        );
      })}
    </div>
  );
}
