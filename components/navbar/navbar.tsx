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
    <header className="sticky top-4 z-50 px-25">
      <div className="relative scanline">
        <div
          className={cn(
            "terminal-grid backdrop-blur-md",
            "border border-nav-border/40",
            "bg-nav/80",
            "rounded-2xl overflow-hidden",
            "shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_8px_30px_rgba(0,0,0,0.15)]",
          )}
        >
          {/* Make this relative so the absolute panel anchors correctly */}
          <div className="relative">
            <div className="mx-auto max-w-7xl px-6 py-3 flex items-center justify-between">
              <Brand />
              <DesktopNav pathname={pathname} />
              <MobileControls
                mobileOpen={mobileOpen}
                setMobileOpen={setMobileOpen}
              />
            </div>

            {/* Overlay panel */}
            <MobilePanel
              mobileOpen={mobileOpen}
              setMobileOpen={setMobileOpen}
              pathname={pathname}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
