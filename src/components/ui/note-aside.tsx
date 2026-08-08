import type { ReactNode } from "react";

export function NoteAside({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className="flex flex-wrap items-start gap-x-1.5 border-l-2 border-accent/50 pl-3 text-xs leading-relaxed text-muted-foreground">
      <span className="font-semibold text-accent">{label}:</span>
      <span>{children}</span>
    </p>
  );
}
