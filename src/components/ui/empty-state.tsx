import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div
      role="status"
      className="flex flex-col items-start gap-3 border border-dashed border-border-strong bg-surface px-6 py-10 text-left"
    >
      <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
        Sin resultados
      </p>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {action}
    </div>
  );
}
