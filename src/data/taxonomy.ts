import type {
  Demo,
  DemoArea,
  DemoCategory,
  DemoDifficulty,
  DemoLearningType,
  DemoStatus,
} from "@/types/demo";
import type { Locale } from "@/i18n/config";

export const areaLabels: Record<Locale, Record<DemoArea, string>> = {
  es: {
    sorting: "Ordenamiento",
    pathfinding: "Búsqueda de caminos",
    graphs: "Grafos",
    "machine-learning": "Machine Learning",
  },
  en: {
    sorting: "Sorting",
    pathfinding: "Pathfinding",
    graphs: "Graphs",
    "machine-learning": "Machine Learning",
  },
};

export const areaOrder: DemoArea[] = ["sorting", "pathfinding", "graphs", "machine-learning"];

export const categoryLabels: Record<Locale, Record<DemoCategory, string>> = {
  es: {
    fundamentos: "Fundamentos",
    regresion: "Regresión",
    clasificacion: "Clasificación",
    clustering: "Clustering",
    nlp: "NLP",
  },
  en: {
    fundamentos: "Fundamentals",
    regresion: "Regression",
    clasificacion: "Classification",
    clustering: "Clustering",
    nlp: "NLP",
  },
};

export const difficultyLabels: Record<Locale, Record<DemoDifficulty, string>> = {
  es: {
    principiante: "Principiante",
    intermedio: "Intermedio",
    avanzado: "Avanzado",
  },
  en: {
    principiante: "Beginner",
    intermedio: "Intermediate",
    avanzado: "Advanced",
  },
};

export const learningTypeLabels: Record<Locale, Record<DemoLearningType, string>> = {
  es: {
    supervisado: "Aprendizaje supervisado",
    "no-supervisado": "Aprendizaje no supervisado",
    transversal: "Transversal",
  },
  en: {
    supervisado: "Supervised learning",
    "no-supervisado": "Unsupervised learning",
    transversal: "Cross-cutting",
  },
};

export const statusLabels: Record<Locale, Record<DemoStatus, string>> = {
  es: {
    disponible: "Disponible",
    planificada: "Planificada",
    proximamente: "Próximamente",
  },
  en: {
    disponible: "Available",
    planificada: "Planned",
    proximamente: "Coming soon",
  },
};

export const difficultyOrder: DemoDifficulty[] = [
  "principiante",
  "intermedio",
  "avanzado",
];

/** Area, then category when the demo has one, then level. */
export function demoLabels(demo: Demo, locale: Locale): string[] {
  return [
    areaLabels[locale][demo.area],
    ...(demo.category ? [categoryLabels[locale][demo.category]] : []),
    difficultyLabels[locale][demo.difficulty],
  ];
}
