import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { localeHref } from "@/i18n/href";

export function SiteFooter({ lang, dictionary }: { lang: Locale; dictionary: Dictionary }) {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>{dictionary.footer.tagline}</p>
        <nav aria-label={dictionary.footer.ariaLabel} className="flex gap-6">
          <Link href={localeHref(lang, "/demos")} className="hover:text-accent">
            {dictionary.footer.catalogLink}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
