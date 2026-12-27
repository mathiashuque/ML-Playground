import type { Locale } from "@/i18n/config";

const DEFAULT_SITE_URL = "https://algorithms-playground.mathiashuque.dev";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL).replace(/\/+$/, "");

export const siteConfig = {
  name: "Algorithms Playground",
  url: siteUrl,
  brand: {
    logo: "/brand/logo.png",
    icon32: "/brand/icon-32.png",
    icon192: "/brand/icon-192.png",
    icon512: "/brand/icon-512.png",
    maskableIcon512: "/brand/icon-maskable-512.png",
    appleTouchIcon: "/brand/apple-touch-icon.png",
  },
};

const localizedCopy: Record<
  Locale,
  { tagline: string; description: string; ogLocale: string; keywords: string[] }
> = {
  es: {
    tagline: "Explora, visualiza y entiende algoritmos en acción.",
    description:
      "Un laboratorio visual e interactivo para entender algoritmos de ordenamiento, búsqueda de caminos, grafos y Machine Learning.",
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
      "algoritmos de ordenamiento",
      "bubble sort",
      "merge sort",
      "quicksort",
      "heapsort",
      "búsqueda de caminos",
      "BFS",
      "DFS",
      "Dijkstra",
      "A*",
      "algoritmos de grafos",
      "Prim",
      "Kruskal",
      "ordenamiento topológico",
    ],
  },
  en: {
    tagline: "Explore, visualize, and understand algorithms in action.",
    description:
      "A visual, interactive lab for understanding sorting, pathfinding, graph, and Machine Learning algorithms.",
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
      "sorting algorithms",
      "bubble sort",
      "merge sort",
      "quicksort",
      "heapsort",
      "pathfinding",
      "BFS",
      "DFS",
      "Dijkstra",
      "A*",
      "graph algorithms",
      "Prim",
      "Kruskal",
      "topological sort",
    ],
  },
};

export function getSiteCopy(locale: Locale) {
  return { ...siteConfig, ...localizedCopy[locale] };
}

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).toString();
}
