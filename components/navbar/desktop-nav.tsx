"use client";

import Link from "next/link";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { categories, topLinks } from "./nav-data";
import { cn } from "./utils";
import { ThemeToggle } from "./theme-toggle";
import { CategoriesDropdown } from "./dropdown";
import { useLocale, useTranslations } from "next-intl";
import { withLocale } from "@/i18n/path";
import { LocaleSwitch } from "./locale-switch";

export function DesktopNav({ pathname }: { pathname: string }) {
  const tLinks = useTranslations("nav");
  const locale = useLocale();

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
          href={withLocale(locale, l.href)}
          className={cn(
            "relative rounded-lg px-3 py-2 text-sm font-mono transition-colors",
            "hover:bg-accent/10",
            isActive(l.href)
              ? "text-accent"
              : "text-slate-700 dark:text-slate-300",
          )}
        >
          {isActive(l.href) && (
            <motion.span
              layoutId="navActivePill"
              className="absolute inset-0 rounded-lg bg-accent/10 border border-accent/20"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
          <span className="relative z-10">{tLinks(l.key)}</span>
        </Link>
      ))}

      <CategoriesDropdown pathname={pathname} active={isInCategories} />

      <div className="ml-2 flex items-center gap-2">
        <LocaleSwitch />
        <ThemeToggle />
      </div>
    </nav>
  );
}
