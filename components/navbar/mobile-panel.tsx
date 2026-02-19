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
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="md:hidden overflow-hidden border-t border-emerald-500/15"
        >
          <div className="mx-auto max-w-7xl px-6 py-4">
            <div className="flex flex-col gap-2">
              {topLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2 font-mono text-sm",
                    "border border-emerald-500/10 bg-emerald-500/5 hover:bg-emerald-500/10 transition-colors",
                    isActive(l.href)
                      ? "text-emerald-600 dark:text-emerald-300"
                      : "text-slate-700 dark:text-slate-300",
                  )}
                >
                  {l.name}
                </Link>
              ))}

              <div className="mt-2 rounded-xl border border-emerald-500/15 bg-white/60 dark:bg-[#060a10]/60 backdrop-blur-md">
                <div className="px-3 py-2 text-xs font-mono text-emerald-600 dark:text-emerald-300/90">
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
                              "rounded-lg px-2.5 py-1.5 text-sm font-mono",
                              "border border-emerald-500/15 bg-emerald-500/5 hover:bg-emerald-500/10 transition-colors",
                              isActive(item.href)
                                ? "text-emerald-600 dark:text-emerald-300"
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
                <span className="text-emerald-600 dark:text-emerald-300">
                  status:
                </span>{" "}
                stable •{" "}
                <span className="text-emerald-600 dark:text-emerald-300">
                  build:
                </span>{" "}
                dev
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
