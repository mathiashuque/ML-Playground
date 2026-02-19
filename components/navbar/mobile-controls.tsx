"use client";

import { Menu, X } from "lucide-react";
import { cn } from "./utils";
import { ThemeToggle } from "./theme-toggle";

export function MobileControls({
  mobileOpen,
  setMobileOpen,
}: {
  mobileOpen: boolean;
  setMobileOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  return (
    <div className="md:hidden flex items-center gap-2">
      <ThemeToggle />
      <button
        type="button"
        aria-label="Toggle menu"
        onClick={() => setMobileOpen((v) => !v)}
        className={cn(
          "rounded-lg p-2",
          "border border-emerald-500/25 bg-emerald-500/5 hover:bg-emerald-500/10 transition-colors",
        )}
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
    </div>
  );
}
