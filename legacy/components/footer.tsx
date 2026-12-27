"use client";

import { Github, Linkedin, Globe } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "./navbar/utils";
import { Brand } from "./navbar/brand";

export function Footer() {
  const t = useTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer
      className={cn(
        "mt-10 w-full",
        "border-t border-border/60",
        "bg-surface-2",
        "shadow-[0_-8px_30px_rgba(2,6,23,0.06)]",
      )}
    >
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
            className="h-5 w-5 text-slate-600 dark:text-slate-400"
          >
            <Github className="h-5 w-5" />
          </SocialLink>

          <SocialLink
            href="https://mathiashuque.dev"
            label="Portfolio"
            className="h-5 w-5 text-slate-600 dark:text-slate-400"
          >
            <Globe className="h-5 w-5" />
          </SocialLink>

          <SocialLink
            href="https://linkedin.com/in/mathias-huque"
            label="LinkedIn"
            className="h-5 w-5 text-slate-600 dark:text-slate-400"
          >
            <Linkedin className="h-5 w-5" />
          </SocialLink>
        </div>

        {/* Divider */}
        <div className="my-10 h-px w-full bg-border/60" />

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
  children,
  className,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "rounded-xl p-3",
        "bg-panel hover:bg-accent/10",
        "border border-border/40",
        "transition duration-200",
        "hover:-translate-y-0.5 hover:shadow-md",
      )}
    >
      <span className={className}>{children}</span>
    </a>
  );
}
