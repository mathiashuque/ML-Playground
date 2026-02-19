"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "./utils";

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  const isDark = mounted ? theme === "dark" || resolvedTheme === "dark" : true;

  return (
    <button
      aria-label="Toggle theme"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "relative inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm",
        "border border-emerald-500/25 bg-emerald-500/5",
        "hover:bg-emerald-500/10 transition-colors",
      )}
      type="button"
    >
      <span className="font-mono text-emerald-300/90 dark:text-emerald-300/90">
        {isDark ? "dark" : "light"}
      </span>
      <span className="dark:text-emerald-400 text-emerald-700">
        {isDark ? <Moon size={16} /> : <Sun size={16} />}
      </span>
    </button>
  );
}
