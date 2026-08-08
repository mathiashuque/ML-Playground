import type { Metadata } from "next";
import { FundamentalsDemoPage } from "@/components/demos/fundamentals/fundamentals-demo-page";
import { getFundamentals } from "@/data/fundamentals";
import { isLocale, defaultLocale } from "@/i18n/config";

type FundamentalsPageProps = PageProps<"/[lang]/fundamentos">;

export async function generateMetadata({
  params,
}: FundamentalsPageProps): Promise<Metadata> {
  const { lang: langParam } = await params;
  const lang = isLocale(langParam) ? langParam : defaultLocale;
  const fundamentals = getFundamentals(lang);
  const url = `/${lang}/fundamentos`;

  return {
    title: fundamentals.name,
    description: fundamentals.shortDescription,
    keywords: fundamentals.relatedConcepts,
    alternates: {
      canonical: url,
      languages: { es: "/es/fundamentos", en: "/en/fundamentos" },
    },
    openGraph: {
      title: fundamentals.name,
      description: fundamentals.shortDescription,
      url,
    },
    twitter: {
      card: "summary_large_image",
      title: fundamentals.name,
      description: fundamentals.shortDescription,
    },
  };
}

export default async function FundamentalsPage({ params, searchParams }: FundamentalsPageProps) {
  const { lang: langParam } = await params;
  const lang = isLocale(langParam) ? langParam : defaultLocale;
  const resolvedSearchParams = await searchParams;
  const urlSearchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(resolvedSearchParams)) {
    if (value === undefined) continue;
    urlSearchParams.set(key, Array.isArray(value) ? value[0] : value);
  }

  return (
    <FundamentalsDemoPage
      demo={getFundamentals(lang)}
      searchParams={urlSearchParams}
      lang={lang}
    />
  );
}
