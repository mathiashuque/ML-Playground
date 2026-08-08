import type { ReactNode } from "react";

export function ConceptGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>;
}

export function ConceptCard({
  term,
  formula,
  children,
}: {
  term: ReactNode;
  formula?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-sm border border-border bg-surface p-3.5">
      <p className="text-xs font-semibold text-foreground">{term}</p>
      {formula && (
        <p className="overflow-x-auto rounded-sm bg-background px-2.5 py-1.5 font-mono text-[13px] whitespace-nowrap text-accent">
          {formula}
        </p>
      )}
      <p className="text-xs leading-relaxed text-muted-foreground">{children}</p>
    </div>
  );
}
