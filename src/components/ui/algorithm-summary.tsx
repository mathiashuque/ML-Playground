import type { ReactNode } from "react";

export function AlgorithmSummary({
  what,
  useCase,
}: {
  what: ReactNode;
  useCase: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
      <p className="text-sm leading-relaxed text-foreground">
        <span className="mr-1.5 font-mono text-[11px] font-semibold tracking-wide text-accent uppercase">
          Qué hace
        </span>
        {what}
      </p>
      <p className="text-sm leading-relaxed text-foreground sm:border-l sm:border-border sm:pl-6">
        <span className="mr-1.5 font-mono text-[11px] font-semibold tracking-wide text-accent uppercase">
          Para qué sirve
        </span>
        {useCase}
      </p>
    </div>
  );
}
