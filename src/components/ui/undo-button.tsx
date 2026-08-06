"use client";

interface UndoButtonProps {
  onUndo: () => void;
  canUndo: boolean;
}

/** Shared "Deshacer" affordance for the three editable surfaces with undo history. */
export function UndoButton({ onUndo, canUndo }: UndoButtonProps) {
  return (
    <button
      type="button"
      onClick={onUndo}
      disabled={!canUndo}
      aria-keyshortcuts="Control+Z Meta+Z"
      title={canUndo ? "Deshacer la última edición confirmada" : "No hay ediciones para deshacer"}
      className="self-start border border-border-strong px-3 py-1.5 text-xs text-foreground hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
    >
      Deshacer
    </button>
  );
}
