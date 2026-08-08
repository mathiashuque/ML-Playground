import type { Demo } from "@/types/demo";

export const fundamentals: Demo = {
  slug: "fundamentos",
  name: "Fundamentos: métricas, overfitting y partición de datos",
  shortDescription:
    "Aprende a separar datos, interpretar métricas y detectar cuándo un modelo aprende demasiado poco o memoriza demasiado.",
  category: "fundamentos",
  difficulty: "principiante",
  learningType: "transversal",
  status: "disponible",
  relatedConcepts: [
    "overfitting",
    "underfitting",
    "validación cruzada",
    "métricas",
  ],
  featured: false,
};
