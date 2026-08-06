"use client";

import { useEffect } from "react";

/**
 * Ctrl/Cmd+Z triggers `onUndo`, except while focus is on a text-editable
 * control (input/textarea/contentEditable) — there, the browser's own
 * per-field undo takes priority over undoing the whole surface's edit
 * history. Mirrors the focus-exclusion pattern used for the spacebar
 * playback shortcut (minifase 3.2, k-means/regression playgrounds): no
 * dependency array, so the listener always closes over the latest
 * `onUndo`.
 */
export function useUndoShortcut(onUndo: () => void) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const isUndoCombo = (event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === "z";
      if (!isUndoCombo) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      const isTextEditable = tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable;
      if (isTextEditable) return;

      event.preventDefault();
      onUndo();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  });
}
