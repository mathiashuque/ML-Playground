"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { cn } from "./utils";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const t = useTranslations("theme");

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  const isDark = mounted ? theme === "dark" || resolvedTheme === "dark" : true;

  return (
    <button
      aria-label={t("toggle")}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "inline-flex items-center rounded-lg font-mono transition-colors",
        "border border-accent/30 bg-surface hover:bg-accent/10",
        compact ? "p-2" : "gap-2 px-3 py-2 text-sm",
      )}
      type="button"
    >
      {!compact && (
        <span className="text-accent">{isDark ? t("dark") : t("light")}</span>
      )}

      <span className="text-accent">
        {isDark ? <Moon size={16} /> : <Sun size={16} />}
      </span>
    </button>
  );
}
