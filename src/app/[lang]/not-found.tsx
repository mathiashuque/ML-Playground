"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getDictionary } from "@/i18n/dictionaries";
import { defaultLocale, isLocale } from "@/i18n/config";
import { localeHref } from "@/i18n/href";

export default function NotFound() {
  const pathname = usePathname();
  const [, maybeLocale] = pathname.split("/");
  const lang = isLocale(maybeLocale) ? maybeLocale : defaultLocale;
  const dictionary = getDictionary(lang);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-6 py-24 text-center">
      <p className="font-mono text-sm text-muted-foreground">{dictionary.notFound.eyebrow}</p>
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">
        {dictionary.notFound.heading}
      </h1>
      <p className="text-base leading-relaxed text-muted-foreground">
        {dictionary.notFound.body}
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link
          href={localeHref(lang, "/")}
          className="border border-border-strong px-5 py-2.5 text-sm font-medium text-foreground hover:border-accent"
        >
          {dictionary.notFound.backHome}
        </Link>
        <Link
          href={localeHref(lang, "/demos")}
          className="border border-accent bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground"
        >
          {dictionary.notFound.backCatalog}
        </Link>
      </div>
    </div>
  );
}
