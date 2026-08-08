import type { Locale } from "@/i18n/config";

const DEFAULT_SITE_URL = "https://ml-playground.vercel.app";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL).replace(/\/+$/, "");

export const siteConfig = {
  name: "ML Playground",
  url: siteUrl,
};

const localizedCopy: Record<
  Locale,
  { tagline: string; description: string; ogLocale: string; keywords: string[] }
> = {
  es: {
    tagline: "Explora, visualiza y entiende Machine Learning en acción.",
    description:
      "Un laboratorio visual e interactivo para explorar, visualizar y entender Machine Learning, desde los fundamentos hasta producción.",
    ogLocale: "es_ES",
    keywords: [
      "machine learning",
      "aprendizaje automático",
      "demos interactivas",
      "regresión lineal",
      "KNN",
      "árbol de decisión",
      "K-Means",
      "TF-IDF",
      "regresión logística",
      "visualización de algoritmos",
    ],
  },
  en: {
    tagline: "Explore, visualize, and understand Machine Learning in action.",
    description:
      "A visual, interactive lab to explore, visualize, and understand Machine Learning, from the fundamentals to production.",
    ogLocale: "en_US",
    keywords: [
      "machine learning",
      "interactive demos",
      "linear regression",
      "KNN",
      "decision tree",
      "K-Means",
      "TF-IDF",
      "logistic regression",
      "algorithm visualization",
    ],
  },
};

export function getSiteCopy(locale: Locale) {
  return { ...siteConfig, ...localizedCopy[locale] };
}

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).toString();
}
