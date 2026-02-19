"use client";

import Link from "next/link";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { categories, topLinks } from "./nav-data";
import { cn } from "./utils";
import { ThemeToggle } from "./theme-toggle";
import { CategoriesDropdown } from "./dropdown";

export function DesktopNav({ pathname }: { pathname: string }) {
  const allCategoryItems = useMemo(
    () => categories.flatMap((c) => c.items),
    [],
  );

  const isActive = (href: string) => pathname === href;
  const isInCategories = allCategoryItems.some((x) => x.href === pathname);

  return (
    <nav className="hidden md:flex items-center gap-2">
      {topLinks.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={cn(
            "relative rounded-lg px-3 py-2 text-sm font-mono transition-colors",
            "hover:bg-emerald-500/10",
            isActive(l.href)
              ? "text-emerald-600 dark:text-emerald-300"
              : "text-slate-700 dark:text-slate-300",
          )}
        >
          {isActive(l.href) && (
            <motion.span
              layoutId="navActivePill"
              className="absolute inset-0 rounded-lg bg-emerald-500/10 border border-emerald-500/20"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
          <span className="relative z-10">{l.name}</span>
        </Link>
      ))}

      <CategoriesDropdown pathname={pathname} active={isInCategories} />

      <div className="ml-2">
        <ThemeToggle />
      </div>
    </nav>
  );
}
