/**
 * Manual theme override shared by the blocking inline script (`ThemeInitScript`,
 * which must stay a plain string in sync with this file — it runs before any
 * bundle loads and can't import it) and `ThemeToggle`. "system" means no
 * explicit choice: `data-theme` is removed from `<html>` and
 * `prefers-color-scheme` decides, same as before this feature existed.
 */
export const THEME_STORAGE_KEY = "algorithms-playground-theme";

export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value);
}

export function readStoredTheme(): Theme {
  if (typeof window === "undefined") return "system";
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  return isTheme(stored) ? stored : "system";
}

function applyTheme(theme: Theme): void {
  if (theme === "system") {
    document.documentElement.removeAttribute("data-theme");
  } else {
    document.documentElement.setAttribute("data-theme", theme);
  }
}

const listeners = new Set<() => void>();

/**
 * `useSyncExternalStore` subscription — localStorage + the `data-theme`
 * attribute are external to React, and this is the one write path
 * (`ThemeToggle`'s `setThemePreference` calls) that can change them client-side,
 * so every subscriber is notified right after the write instead of relying
 * on the browser's `storage` event (which only fires in *other* tabs).
 */
export function subscribeToTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getThemeSnapshot(): Theme {
  return readStoredTheme();
}

export function getThemeServerSnapshot(): Theme {
  return "system";
}

/** The only place theme preference is written: applies it to the DOM, persists it, and notifies subscribers. */
export function setThemePreference(theme: Theme): void {
  applyTheme(theme);
  if (theme === "system") {
    window.localStorage.removeItem(THEME_STORAGE_KEY);
  } else {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }
  for (const listener of listeners) listener();
}

/**
 * Source of truth for the blocking `<script>` inlined in the root layout.
 * Kept as a single template string (not a real function call) because it
 * runs via `next/script` `beforeInteractive`, before React or any module
 * graph exists — it must be self-contained, synchronous, and tiny. Mirrors
 * `readStoredTheme` + `applyTheme` above; update both together.
 */
export function themeInitScript(): string {
  return `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t);}}catch(e){}})();`;
}
