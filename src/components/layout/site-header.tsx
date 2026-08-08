"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/lib/site-config";
import { ThemeToggle } from "./theme-toggle";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { localeHref } from "@/i18n/href";

export function SiteHeader({ lang, dictionary }: { lang: Locale; dictionary: Dictionary }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const navLinks = [
    { href: localeHref(lang, "/"), label: dictionary.nav.home },
    { href: localeHref(lang, "/fundamentos"), label: dictionary.nav.fundamentals },
    { href: localeHref(lang, "/demos"), label: dictionary.nav.catalog },
    { href: localeHref(lang, "/glosario"), label: dictionary.nav.glossary },
  ];

  const otherLocale: Locale = lang === "es" ? "en" : "es";
  const currentPathWithoutLocale = pathname.replace(new RegExp(`^/${lang}(?=/|$)`), "") || "/";
  const languageSwitchHref = localeHref(otherLocale, currentPathWithoutLocale);

  function isActive(href: string) {
    if (href === localeHref(lang, "/")) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  // Escape is the expected way to dismiss an open disclosure menu; without
  // this, a keyboard/screen reader user who opens the menu has no way to
  // close it other than tabbing to the toggle button again.
  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href={localeHref(lang, "/")}
          className="font-mono text-sm font-semibold tracking-tight text-foreground"
        >
          {siteConfig.name}
        </Link>

        <button
          ref={menuButtonRef}
          type="button"
          className="border border-border-strong px-3 py-1.5 text-sm sm:hidden"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((value) => !value)}
        >
          <span aria-hidden="true">{menuOpen ? "✕" : "☰"}</span>
          <span className="sr-only">
            {menuOpen ? dictionary.nav.closeMenu : dictionary.nav.openMenu}
          </span>
        </button>

        <nav
          id="primary-navigation"
          aria-label={dictionary.nav.ariaLabel}
          className={`${
            menuOpen ? "flex" : "hidden"
          } absolute inset-x-0 top-full flex-col gap-1 border-b border-border bg-surface px-6 py-4 sm:static sm:flex sm:flex-row sm:items-center sm:gap-6 sm:border-none sm:bg-transparent sm:p-0`}
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
              className={`py-2 text-sm sm:py-0 ${
                isActive(link.href)
                  ? "font-semibold text-accent"
                  : "text-foreground hover:text-accent"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {/*
            Plain <a>, not next/link: the [lang] segment is the root layout
            itself, so a client-side transition across it recreates <html>
            from scratch and silently drops the imperative data-theme
            override (see src/lib/theme.ts). A full navigation re-runs the
            theme-init inline script from fresh SSR HTML instead.
          */}
          <a
            href={languageSwitchHref}
            onClick={() => setMenuOpen(false)}
            aria-label={
              otherLocale === "en"
                ? dictionary.languageSwitcher.toEn
                : dictionary.languageSwitcher.toEs
            }
            className="py-2 font-mono text-xs uppercase tracking-wide text-foreground hover:text-accent sm:py-0"
          >
            {otherLocale}
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
