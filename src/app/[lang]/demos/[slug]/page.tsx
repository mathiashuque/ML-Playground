import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getDemos, getDemoBySlug } from "@/data/demos";
import { categoryLabels, difficultyLabels, statusLabels } from "@/data/taxonomy";
import { DemoShell } from "@/components/demos/demo-shell";
import { demoPageRegistry } from "@/components/demos/registry";
import { EmptyState } from "@/components/ui/empty-state";
import { absoluteUrl } from "@/lib/site-config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { isLocale, defaultLocale, type Locale } from "@/i18n/config";
import { localeHref } from "@/i18n/href";
import { interpolate } from "@/i18n/format";
import type { Demo } from "@/types/demo";

type DemoPageProps = PageProps<"/[lang]/demos/[slug]">;

export function generateStaticParams() {
  return getDemos(defaultLocale).map((demo) => ({ slug: demo.slug }));
}

export async function generateMetadata({ params }: DemoPageProps): Promise<Metadata> {
  const { lang: langParam, slug } = await params;
  const lang = isLocale(langParam) ? langParam : defaultLocale;
  const demo = getDemoBySlug(slug, lang);

  if (!demo) {
    return { title: getDictionary(lang).demoDetail.notFoundTitle };
  }

  const url = `/${lang}/demos/${demo.slug}`;

  return {
    title: demo.name,
    description: demo.shortDescription,
    keywords: [
      ...demo.relatedConcepts,
      categoryLabels[lang][demo.category],
      difficultyLabels[lang][demo.difficulty],
    ],
    alternates: {
      canonical: url,
      languages: { es: `/es/demos/${demo.slug}`, en: `/en/demos/${demo.slug}` },
    },
    openGraph: {
      title: demo.name,
      description: demo.shortDescription,
      url,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: demo.name,
      description: demo.shortDescription,
    },
  };
}

function demoJsonLd(demo: Demo, lang: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: demo.name,
    description: demo.shortDescription,
    url: absoluteUrl(localeHref(lang, `/demos/${demo.slug}`)),
    educationalLevel: difficultyLabels[lang][demo.difficulty],
    about: categoryLabels[lang][demo.category],
    teaches: demo.relatedConcepts,
    isAccessibleForFree: true,
    learningResourceType: "Interactive demo",
  };
}

function PendingSection({
  demoName,
  section,
  dictionary,
}: {
  demoName: string;
  section: string;
  dictionary: Dictionary;
}) {
  return (
    <EmptyState
      eyebrow={dictionary.demoDetail.pendingEyebrow}
      title={interpolate(dictionary.demoDetail.pendingTitleTemplate, { section })}
      description={interpolate(dictionary.demoDetail.pendingDescriptionTemplate, { demoName })}
    />
  );
}

export default async function DemoDetailPage({ params, searchParams }: DemoPageProps) {
  const { lang: langParam, slug } = await params;
  const lang = isLocale(langParam) ? langParam : defaultLocale;
  const dictionary = getDictionary(lang);

  if (slug === "fundamentos") {
    redirect(localeHref(lang, "/fundamentos"));
  }

  const demo = getDemoBySlug(slug, lang);

  if (!demo) {
    notFound();
  }

  if (demo.status !== "disponible") {
    return (
      <DemoShell
        demo={demo}
        lang={lang}
        dictionary={dictionary}
        description={
          <>
            <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
              {interpolate(dictionary.demoDetail.statusIntroTemplate, {
                status: statusLabels[lang][demo.status].toLowerCase(),
                shortDescription: demo.shortDescription,
              })}
            </p>
            <PendingSection
              demoName={demo.name}
              section={dictionary.demoShell.sections.description}
              dictionary={dictionary}
            />
          </>
        }
        playground={
          <PendingSection
            demoName={demo.name}
            section={dictionary.demoShell.sections.playground}
            dictionary={dictionary}
          />
        }
        relatedConcepts={
          demo.relatedConcepts.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {demo.relatedConcepts.map((concept) => (
                <li
                  key={concept}
                  className="border border-border px-3 py-1 text-sm text-muted-foreground"
                >
                  {concept}
                </li>
              ))}
            </ul>
          )
        }
        references={
          <PendingSection
            demoName={demo.name}
            section={dictionary.demoShell.sections.references}
            dictionary={dictionary}
          />
        }
      />
    );
  }

  const DemoPageComponent = demoPageRegistry[demo.slug];
  if (!DemoPageComponent) {
    // A demo marked "disponible" in src/data/demos.ts without a matching
    // registry entry is a data/registry mismatch, not a valid content state.
    notFound();
  }

  const resolvedSearchParams = await searchParams;
  const urlSearchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(resolvedSearchParams)) {
    if (value === undefined) continue;
    urlSearchParams.set(key, Array.isArray(value) ? value[0] : value);
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(demoJsonLd(demo, lang)) }}
      />
      <DemoPageComponent demo={demo} searchParams={urlSearchParams} lang={lang} />
    </>
  );
}
