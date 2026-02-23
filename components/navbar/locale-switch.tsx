"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "./utils";

const LOCALES = ["en", "es"] as const;

function stripLocale(pathname: string) {
  const parts = pathname.split("/");
  const maybeLocale = parts[1];
  if ((LOCALES as readonly string[]).includes(maybeLocale)) {
    return "/" + parts.slice(2).join("/");
  }
  return pathname;
}

export function LocaleSwitch({ compact = false }: { compact?: boolean }) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const basePath = stripLocale(pathname);

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border border-accent/30 bg-surface",
        compact ? "p-1" : "px-1 py-1"
      )}
    >
      {LOCALES.map((l) => {
        const active = l === locale;

        return (
          <button
            key={l}
            type="button"
            onClick={() => router.push(`/${l}${basePath}`)}
            className={cn(
              "px-3 py-1.5 text-sm font-mono rounded-md transition-colors",
              active
                ? "bg-accent/15 text-accent"
                : "text-slate-700 dark:text-slate-300 hover:bg-accent/10"
            )}
          >
            {l.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
