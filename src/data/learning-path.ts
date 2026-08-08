import { getDemos } from "@/data/demos";
import { getFundamentals } from "@/data/fundamentals";
import { localeHref } from "@/i18n/href";
import type { Locale } from "@/i18n/config";
import type { Demo } from "@/types/demo";

export interface LearningPathStep {
  demo: Demo;
  href: string;
}

const algorithmOrder = [
  "regresion-lineal",
  "knn",
  "arbol-decision",
  "regresion-logistica",
  "k-means",
  "tfidf-similitud",
] as const;

function algorithmStep(
  slug: (typeof algorithmOrder)[number],
  locale: Locale,
  demos: Demo[],
): LearningPathStep {
  const demo = demos.find((candidate) => candidate.slug === slug);

  if (!demo) {
    throw new Error(`Algorithm "${slug}" does not exist in the catalog.`);
  }

  return { demo, href: localeHref(locale, `/demos/${demo.slug}`) };
}

export function getLearningPath(locale: Locale): LearningPathStep[] {
  const demos = getDemos(locale);
  return [
    { demo: getFundamentals(locale), href: localeHref(locale, "/fundamentos") },
    ...algorithmOrder.map((slug) => algorithmStep(slug, locale, demos)),
  ];
}
