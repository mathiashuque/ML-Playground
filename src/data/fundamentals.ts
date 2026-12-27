import type { Demo } from "@/types/demo";
import type { Locale } from "@/i18n/config";

const fundamentalsContent: Record<
  Locale,
  { name: string; shortDescription: string; relatedConcepts: string[] }
> = {
  es: {
    name: "Fundamentos: métricas, overfitting y partición de datos",
    shortDescription:
      "Aprende a separar datos, interpretar métricas y detectar cuándo un modelo aprende demasiado poco o memoriza demasiado.",
    relatedConcepts: ["overfitting", "underfitting", "validación cruzada", "métricas"],
  },
  en: {
    name: "Fundamentals: metrics, overfitting, and data splitting",
    shortDescription:
      "Learn to split data, interpret metrics, and spot when a model is learning too little or memorizing too much.",
    relatedConcepts: ["overfitting", "underfitting", "cross-validation", "metrics"],
  },
};

export function getFundamentals(locale: Locale): Demo {
  return {
    slug: "fundamentos",
    area: "machine-learning",
    category: "fundamentos",
    difficulty: "principiante",
    learningType: "transversal",
    status: "disponible",
    featured: false,
    ...fundamentalsContent[locale],
  };
}
