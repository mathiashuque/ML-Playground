"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { categories } from "./nav-data";
import { cn } from "./utils";
import { useOnClickOutside } from "./use-on-click-outside";
import { useLocale, useTranslations } from "next-intl";
import { withLocale } from "@/i18n/path";

export function CategoriesDropdown({
  pathname,
  active,
}: {
  pathname: string;
  active: boolean;
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useOnClickOutside<HTMLDivElement>(() => setDropdownOpen(false));

  const locale = useLocale();
  const tNav = useTranslations("nav");
  const tCategory = useTranslations("category");
  const tAlgo = useTranslations("algo");

  const isActive = (href: string) => pathname === href;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setDropdownOpen((v) => !v)}
        className={cn(
          "relative rounded-lg px-3 py-2 text-sm font-mono",
          "transition-colors hover:bg-accent/10",
          active ? "text-accent" : "text-slate-700 dark:text-slate-300",
        )}
        aria-expanded={dropdownOpen}
        aria-haspopup="menu"
      >
        <span className="inline-flex items-center gap-1">
          {tNav("categories")}
          <motion.span
            animate={{ rotate: dropdownOpen ? 180 : 0 }}
            transition={{ duration: 0.18 }}
            className="inline-flex"
          >
            <ChevronDown size={16} />
          </motion.span>
        </span>
      </button>

      <AnimatePresence>
        {dropdownOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className={cn(
              "absolute right-0 mt-2 w-105 overflow-hidden rounded-xl",
              "border border-nav-border/40",
              "bg-panel/95 backdrop-blur-md shadow-lg",
            )}
            role="menu"
          >
            <div className="grid grid-cols-3 gap-0">
              {categories.map((cat) => (
                <div key={cat.labelKey} className="p-3">
                  <div className="mb-2 text-xs font-mono text-accent/90">
                    {tCategory(cat.labelKey)}
                  </div>
                  <div className="flex flex-col gap-1">
                    {cat.items.map((item) => (
                      <Link
                        key={item.href}
                        href={withLocale(locale, item.href)}
                        onClick={() => setDropdownOpen(false)}
                        className={cn(
                          "rounded-lg px-2 py-1.5 text-sm font-mono transition-colors",
                          "hover:bg-accent/10",
                          isActive(item.href)
                            ? "text-accent"
                            : "text-slate-700 dark:text-slate-300",
                        )}
                        role="menuitem"
                      >
                        {tAlgo(item.key)}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="px-3 py-2 border-t border-nav-border/30 text-xs font-mono text-slate-600 dark:text-slate-400">
              {tNav("tip", { key: "/" })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
