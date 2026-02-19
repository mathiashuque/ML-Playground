"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "./utils";
import { Brand } from "./brand";
import { DesktopNav } from "./desktop-nav";
import { MobileControls } from "./mobile-controls";
import { MobilePanel } from "./mobile-panel";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50">
      <div className="relative scanline">
        <div
          className={cn(
            "terminal-grid",
            "backdrop-blur-md",
            "border-b border-emerald-500/15",
            "bg-white/70 dark:bg-[#05070a]/70",
          )}
        >
          <div className="mx-auto max-w-7xl px-6 py-3 flex items-center justify-between">
            <Brand />
            <DesktopNav pathname={pathname} />
            <MobileControls mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
          </div>

          <MobilePanel
            mobileOpen={mobileOpen}
            setMobileOpen={setMobileOpen}
            pathname={pathname}
          />
        </div>
      </div>
    </header>
  );
}
