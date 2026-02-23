"use client";

import { Github, Linkedin, Globe } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "./navbar/utils";
import { Brand } from "./navbar/brand";

export function Footer() {
  const t = useTranslations("footer");
  const year = new Date().getFullYear();

  const iconClass = cn(
    "text-slate-600 dark:text-slate-400",
    "hover:text-accent transition-colors",
  );

  return (
    <footer className="mt-20 w-full border-t border-nav-border/30 bg-nav/60 backdrop-blur-md">
      <div className="mx-auto w-full max-w-3xl px-6 py-14 text-center">

        {/* Brand */}
        <div className="flex justify-center">
          <Brand />
        </div>

        {/* Subtitle */}
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {t("subtitle")}
        </p>

        {/* Social links */}
        <div className="mt-8 flex justify-center gap-8">
          <SocialLink
            href="https://github.com/mathiashuque"
            label="GitHub"
            className={iconClass}
          >
            <Github className="h-5 w-5" />
          </SocialLink>

          <SocialLink
            href="https://mathiashuque.dev"
            label="Portfolio"
            className={iconClass}
          >
            <Globe className="h-5 w-5" />
          </SocialLink>

          <SocialLink
            href="https://linkedin.com/in/mathias-huque"
            label="LinkedIn"
            className={iconClass}
          >
            <Linkedin className="h-5 w-5" />
          </SocialLink>
        </div>

        {/* Divider */}
        <div className="my-10 h-px w-full bg-slate-200/20 dark:bg-slate-800/40" />

        {/* Copyright */}
        <p className="text-xs text-slate-500 dark:text-slate-500">
          © {year} AlgoViz. {t("credits")}
        </p>
      </div>
    </footer>
  );
}

function SocialLink({
  href,
  label,
  className,
  children,
}: {
  href: string;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}
