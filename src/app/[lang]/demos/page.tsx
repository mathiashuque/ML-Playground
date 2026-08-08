import type { Metadata } from "next";
import { getDemos } from "@/data/demos";
import { CatalogClient } from "@/components/demos/catalog-client";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, defaultLocale } from "@/i18n/config";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/demos">): Promise<Metadata> {
  const { lang: langParam } = await params;
  const lang = isLocale(langParam) ? langParam : defaultLocale;
  const { title, description } = getDictionary(lang).demosCatalog;

  return {
    title,
    description,
    alternates: {
      canonical: `/${lang}/demos`,
      languages: { es: "/es/demos", en: "/en/demos" },
    },
    openGraph: {
      title,
      description,
      url: `/${lang}/demos`,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function DemosCatalogPage({ params }: PageProps<"/[lang]/demos">) {
  const { lang: langParam } = await params;
  const lang = isLocale(langParam) ? langParam : defaultLocale;
  const dictionary = getDictionary(lang);
  const demos = getDemos(lang);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <header className="mb-8 flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          {dictionary.demosCatalog.title}
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          {dictionary.demosCatalog.pageIntro}
        </p>
      </header>

      <CatalogClient demos={demos} lang={lang} dictionary={dictionary} />
    </div>
  );
}
