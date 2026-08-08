import { demos } from "@/data/demos";
import { fundamentals } from "@/data/fundamentals";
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

function algorithmStep(slug: (typeof algorithmOrder)[number]): LearningPathStep {
  const demo = demos.find((candidate) => candidate.slug === slug);

  if (!demo) {
    throw new Error(`El algoritmo "${slug}" no existe en el catálogo.`);
  }

  return { demo, href: `/demos/${demo.slug}` };
}

export const learningPath: LearningPathStep[] = [
  { demo: fundamentals, href: "/fundamentos" },
  ...algorithmOrder.map(algorithmStep),
];

