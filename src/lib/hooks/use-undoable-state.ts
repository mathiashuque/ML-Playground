"use client";

import { useState, useRef } from "react";

export const UNDO_HISTORY_LIMIT = 20;

export interface UndoableState<T> {
  /** Current value, including any not-yet-committed live edit. */
  state: T;
  /** Update the displayed value without recording an undo step (e.g. one keystroke of many in a field). */
  setLive: (next: T) => void;
  /** Record the current live value as one undo step, if it differs from the last committed value (e.g. on blur). */
  commit: () => void;
  /** Apply and record a value as a single undo step in one call (e.g. add/remove a row). */
  setCommitted: (next: T) => void;
  /** Restore the previously committed value, if any; returns it so callers can react without waiting a render. */
  undo: () => T | undefined;
  canUndo: boolean;
  /** Replace the value and clear history — for a full reset (new dataset, new preset), not an edit. */
  reset: (next: T) => void;
}

/**
 * Session-only undo history for a manually-edited value: the points table
 * (regression), the confusion matrix (fundamentals), and the documents list
 * (TF-IDF). Distinguishes "live" edits (every keystroke — updates the UI but
 * doesn't grow history) from "committed" edits (one history entry per
 * confirmed field edit, i.e. on blur, or per discrete action like add/remove
 * a row) — so undo restores the state before the last *confirmed* change,
 * not the state before the last keystroke.
 *
 * Never touches the URL: callers own that boundary (see ADR 0004/0005/0006 —
 * manual edits are session state, not part of the reproducible URL).
 */
export function useUndoableState<T>(initial: T, limit: number = UNDO_HISTORY_LIMIT): UndoableState<T> {
  const [state, setState] = useState(initial);
  const [history, setHistory] = useState<T[]>([]);
  const committedRef = useRef(initial);

  function setLive(next: T) {
    setState(next);
  }

  function commit() {
    if (Object.is(state, committedRef.current)) return;
    setHistory([...history, committedRef.current].slice(-limit));
    committedRef.current = state;
  }

  function setCommitted(next: T) {
    const pendingIsDirty = !Object.is(state, committedRef.current);
    const nextHistory = pendingIsDirty
      ? [...history, committedRef.current, state]
      : [...history, state];
    setHistory(nextHistory.slice(-limit));
    committedRef.current = next;
    setState(next);
  }

  function undo() {
    if (history.length === 0) return undefined;
    const previous = history[history.length - 1];
    committedRef.current = previous;
    setState(previous);
    setHistory(history.slice(0, -1));
    return previous;
  }

  function reset(next: T) {
    committedRef.current = next;
    setState(next);
    setHistory([]);
  }

  return { state, setLive, commit, setCommitted, undo, canUndo: history.length > 0, reset };
}
