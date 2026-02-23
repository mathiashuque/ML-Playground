import { cn } from "@/components/navbar/utils";
import { useTranslations } from "next-intl";

export function GraphLegend() {
  const tGraph = useTranslations("graph");

  return (
    <div className="mt-3 shrink-0 flex flex-wrap gap-4 text-xs font-mono text-slate-600 dark:text-slate-400">
      <LegendItem
        color="bg-slate-200/70 dark:bg-slate-800/70"
        label={tGraph("canvas.legend.idle")}
      />
      <LegendItem color="bg-sky-500/60" label={tGraph("canvas.legend.visited")} />
      <LegendItem
        color="bg-amber-400/80"
        label={tGraph("canvas.legend.frontier")}
      />
      <LegendItem
        color="bg-violet-500/90"
        label={tGraph("canvas.legend.path")}
      />
      <LegendItem
        color="bg-white dark:bg-black ring-2 ring-fuchsia-400/70"
        label={tGraph("canvas.legend.current")}
      />
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={cn("w-4 h-4 rounded-sm border border-border", color)} />
      <span>{label}</span>
    </div>
  );
}