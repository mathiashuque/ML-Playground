import type { Metadata } from "next";
import { getGlossary } from "@/data/glossary";
import { getDemos } from "@/data/demos";
import { getFundamentals } from "@/data/fundamentals";
import { GlossaryClient } from "@/components/glossary/glossary-client";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, defaultLocale } from "@/i18n/config";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/glosario">): Promise<Metadata> {
  const { lang: langParam } = await params;
  const lang = isLocale(langParam) ? langParam : defaultLocale;
  const { title, description } = getDictionary(lang).glosario;

  return {
    title,
    description,
    alternates: {
      canonical: `/${lang}/glosario`,
      languages: { es: "/es/glosario", en: "/en/glosario" },
    },
    openGraph: {
      title,
      description,
      url: `/${lang}/glosario`,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function GlossaryPage({ params }: PageProps<"/[lang]/glosario">) {
  const { lang: langParam } = await params;
  const lang = isLocale(langParam) ? langParam : defaultLocale;
  const dictionary = getDictionary(lang);

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <header className="mb-8 flex flex-col gap-3 border-b border-border pb-8">
        <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
          {dictionary.glosario.eyebrow}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          {dictionary.glosario.title}
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          {dictionary.glosario.pageIntro}
        </p>
      </header>

      <GlossaryClient
        entries={getGlossary(lang)}
        demos={[...getDemos(lang), getFundamentals(lang)]}
        lang={lang}
        dictionary={dictionary}
      />
    </div>
  );
}
