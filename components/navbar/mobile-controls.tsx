"use client";

import { Menu, X } from "lucide-react";
import { cn } from "./utils";
import { ThemeToggle } from "./theme-toggle";
import { LocaleSwitch } from "./locale-switch";

export function MobileControls({
  mobileOpen,
  setMobileOpen,
}: {
  mobileOpen: boolean;
  setMobileOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  return (
    <div className="md:hidden flex items-center gap-2">
      <LocaleSwitch compact />
      <ThemeToggle compact />

      <button
        type="button"
        aria-label="Toggle menu"
        onClick={() => setMobileOpen((v) => !v)}
        className={cn(
          "rounded-lg p-2 transition-colors",
          "border border-accent/25 bg-accent/5 hover:bg-accent/10",
        )}
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
    </div>
  );
}
