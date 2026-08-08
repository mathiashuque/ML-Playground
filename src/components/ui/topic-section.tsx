import type { ReactNode } from "react";

export function TopicSection({
  index,
  title,
  lead,
  children,
}: {
  index: number;
  title: string;
  lead?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 border-t border-border pt-6">
      <div className="flex items-baseline gap-2.5">
        <span aria-hidden="true" className="font-mono text-xs font-semibold text-accent">
          {String(index).padStart(2, "0")}
        </span>
        <h3 className="text-sm font-semibold tracking-wide text-foreground uppercase">{title}</h3>
      </div>
      {lead && <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{lead}</p>}
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}
