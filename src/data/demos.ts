import type { Demo } from "@/types/demo";

export const demos: Demo[] = [
  {
    slug: "regresion-lineal",
    name: "Regresión lineal",
    shortDescription:
      "Ajusta una línea a un conjunto de puntos y observa cómo cambia el error cuadrático medio.",
    category: "regresion",
    difficulty: "principiante",
    learningType: "supervisado",
    status: "disponible",
    relatedConcepts: [
      "función de pérdida",
      "descenso de gradiente",
      "outliers",
      "regularización",
    ],
    featured: true,
  },
  {
    slug: "knn",
    name: "K-Nearest Neighbors",
    shortDescription:
      "Clasifica un punto nuevo según sus vecinos más cercanos y observa el efecto de k.",
    category: "clasificacion",
    difficulty: "principiante",
    learningType: "supervisado",
    status: "disponible",
    relatedConcepts: ["distancia", "escalado de features", "coste de inferencia"],
    featured: true,
  },
  {
    slug: "arbol-decision",
    name: "Árbol de decisión",
    shortDescription:
      "Visualiza cómo se divide el espacio de datos y cómo crece el árbol en paralelo.",
    category: "clasificacion",
    difficulty: "intermedio",
    learningType: "supervisado",
    status: "disponible",
    relatedConcepts: ["Gini", "entropía", "profundidad", "overfitting"],
    featured: false,
  },
  {
    slug: "regresion-logistica",
    name: "Regresión logística",
    shortDescription:
      "Ajusta una frontera lineal que separa dos clases y observa cómo evoluciona la log-loss.",
    category: "clasificacion",
    difficulty: "intermedio",
    learningType: "supervisado",
    status: "disponible",
    relatedConcepts: [
      "función sigmoide",
      "log-loss",
      "descenso de gradiente",
      "escalado de features",
    ],
    featured: false,
  },
  {
    slug: "k-means",
    name: "K-Means",
    shortDescription:
      "Ejecuta iteración a iteración un algoritmo de clustering y observa cómo se mueven los centroides.",
    category: "clustering",
    difficulty: "intermedio",
    learningType: "no-supervisado",
    status: "disponible",
    relatedConcepts: ["centroides", "inercia", "inicialización", "elección de k"],
    featured: true,
  },
  {
    slug: "tfidf-similitud",
    name: "Similitud de textos con TF-IDF",
    shortDescription:
      "Compara dos textos y observa su representación vectorial y su similitud del coseno.",
    category: "nlp",
    difficulty: "intermedio",
    learningType: "no-supervisado",
    status: "disponible",
    relatedConcepts: ["tokenización", "TF-IDF", "similitud del coseno"],
    featured: false,
  },
  {
    slug: "fundamentos",
    name: "Fundamentos: métricas, overfitting y partición de datos",
    shortDescription:
      "Divide manualmente un dataset en entrenamiento y test para observar la capacidad de generalización.",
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
  },
];

export function getDemoBySlug(slug: string): Demo | undefined {
  return demos.find((demo) => demo.slug === slug);
}

export function getFeaturedDemos(): Demo[] {
  return demos.filter((demo) => demo.featured);
}
