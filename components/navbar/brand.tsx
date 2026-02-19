import Link from "next/link";
import { cn } from "./utils";
import { APP_VERSION } from "@/lib/version";

export function Brand() {
  const version = APP_VERSION;

  return (
    <Link
      href="/"
      className={cn(
        "group flex items-center gap-3",
        "font-mono tracking-tight",
      )}
    >
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-accent/25 bg-accent/10">
        <span className="text-accent">&gt;_</span>
      </span>

      <span className="text-base md:text-lg">
        <span className="text-accent">Algo</span>
        <span className="text-slate-900 dark:text-slate-100">Visualizer</span>
        <span className="ml-2 text-xs text-accent/70 group-hover:text-accent transition-colors">
          v{version}
        </span>
      </span>
    </Link>
  );
}
