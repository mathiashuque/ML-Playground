import Link from "next/link";
import { cn } from "./utils";

export function Brand() {
  return (
    <Link
      href="/"
      className={cn(
        "group flex items-center gap-3",
        "font-mono tracking-tight",
      )}
    >
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10">
        <span className="text-emerald-400 dark:text-emerald-400">&gt;_</span>
      </span>
      <span className="text-base md:text-lg">
        <span className="text-emerald-600 dark:text-emerald-300">Algo</span>
        <span className="text-slate-900 dark:text-slate-100">Visualizer</span>
        <span className="ml-2 text-xs text-emerald-500/70 group-hover:text-emerald-500 transition-colors">
          v0.1
        </span>
      </span>
    </Link>
  );
}
