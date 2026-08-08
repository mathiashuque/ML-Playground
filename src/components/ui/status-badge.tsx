import type { DemoStatus } from "@/types/demo";
import { statusLabels } from "@/data/taxonomy";
import type { Locale } from "@/i18n/config";

const STATUS_MARKERS: Record<DemoStatus, string> = {
  disponible: "●",
  planificada: "◐",
  proximamente: "○",
};

const STATUS_STYLES: Record<DemoStatus, string> = {
  disponible: "border-accent/50 text-accent",
  planificada: "border-border-strong text-muted-foreground",
  proximamente: "border-border-strong text-muted-foreground",
};

export function StatusBadge({ status, lang }: { status: DemoStatus; lang: Locale }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-xs uppercase tracking-wide ${STATUS_STYLES[status]}`}
    >
      <span aria-hidden="true">{STATUS_MARKERS[status]}</span>
      {statusLabels[lang][status]}
    </span>
  );
}
