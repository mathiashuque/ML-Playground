"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { categories, topLinks } from "./nav-data";
import { cn } from "./utils";

export function MobilePanel({
  mobileOpen,
  setMobileOpen,
  pathname,
}: {
  mobileOpen: boolean;
  setMobileOpen: React.Dispatch<React.SetStateAction<boolean>>;
  pathname: string;
}) {
  const isActive = (href: string) => pathname === href;

  return (
    <AnimatePresence>
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, scaleY: 0.98, transformOrigin: "top" }}
          animate={{ opacity: 1, scaleY: 1 }}
          exit={{ opacity: 0, scaleY: 0.98 }}
          transition={{ duration: 0.2 }}
          className={cn(
            "md:hidden absolute left-0 right-0 top-full z-50",
            "border-t border-nav-border/40 bg-panel",
            "backdrop-blur-md",
          )}
        >
          <div className="mx-auto max-w-7xl px-6 py-4">
            <div className="flex flex-col gap-2">
              {topLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2 font-mono text-sm transition-colors",
                    "border border-border bg-surface hover:bg-accent/10",
                    isActive(l.href) ? "text-accent" : "text-slate-700 dark:text-slate-300",
                  )}
                >
                  {l.name}
                </Link>
              ))}

              <div className="mt-2 rounded-xl border border-border bg-surface/70 backdrop-blur-md">
                <div className="px-3 py-2 text-xs font-mono text-accent/90">
                  Categories
                </div>

                <div className="px-3 pb-3 space-y-3">
                  {categories.map((cat) => (
                    <div key={cat.label}>
                      <div className="mb-1 text-xs font-mono text-slate-600 dark:text-slate-400">
                        {cat.label}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {cat.items.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={cn(
                              "rounded-lg px-2.5 py-1.5 text-sm font-mono transition-colors",
                              "border border-border bg-surface hover:bg-accent/10",
                              isActive(item.href)
                                ? "text-accent"
                                : "text-slate-700 dark:text-slate-300",
                            )}
                          >
                            {item.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-1 text-xs font-mono text-slate-600 dark:text-slate-400">
                <span className="text-accent">status:</span> stable •{" "}
                <span className="text-accent">build:</span> dev
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
