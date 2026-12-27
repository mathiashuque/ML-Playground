import type {
  Demo,
  DemoArea,
  DemoCategory,
  DemoDifficulty,
  DemoLearningType,
  DemoStatus,
} from "@/types/demo";
import type { Locale } from "@/i18n/config";

interface DemoMeta {
  slug: string;
  area: DemoArea;
  category?: DemoCategory;
  difficulty: DemoDifficulty;
  learningType?: DemoLearningType;
  status: DemoStatus;
  featured: boolean;
}

interface DemoContent {
  name: string;
  shortDescription: string;
  relatedConcepts: string[];
}

const demoMeta: DemoMeta[] = [
  {
    slug: "regresion-lineal",
    area: "machine-learning",
    category: "regresion",
    difficulty: "principiante",
    learningType: "supervisado",
    status: "disponible",
    featured: true,
  },
  {
    slug: "knn",
    area: "machine-learning",
    category: "clasificacion",
    difficulty: "principiante",
    learningType: "supervisado",
    status: "disponible",
    featured: true,
  },
  {
    slug: "arbol-decision",
    area: "machine-learning",
    category: "clasificacion",
    difficulty: "intermedio",
    learningType: "supervisado",
    status: "disponible",
    featured: false,
  },
  {
    slug: "regresion-logistica",
    area: "machine-learning",
    category: "clasificacion",
    difficulty: "intermedio",
    learningType: "supervisado",
    status: "disponible",
    featured: false,
  },
  {
    slug: "k-means",
    area: "machine-learning",
    category: "clustering",
    difficulty: "intermedio",
    learningType: "no-supervisado",
    status: "disponible",
    featured: true,
  },
  {
    slug: "tfidf-similitud",
    area: "machine-learning",
    category: "nlp",
    difficulty: "intermedio",
    learningType: "no-supervisado",
    status: "disponible",
    featured: false,
  },
];

const demoContent: Record<Locale, Record<string, DemoContent>> = {
  es: {
    "regresion-lineal": {
      name: "Regresión lineal",
      shortDescription:
        "Ajusta una línea a un conjunto de puntos y observa cómo cambia el error cuadrático medio.",
      relatedConcepts: [
        "función de pérdida",
        "descenso de gradiente",
        "outliers",
        "regularización",
      ],
    },
    knn: {
      name: "K-Nearest Neighbors",
      shortDescription:
        "Clasifica un punto nuevo según sus vecinos más cercanos y observa el efecto de k.",
      relatedConcepts: ["distancia", "escalado de features", "coste de inferencia"],
    },
    "arbol-decision": {
      name: "Árbol de decisión",
      shortDescription:
        "Visualiza cómo se divide el espacio de datos y cómo crece el árbol en paralelo.",
      relatedConcepts: ["Gini", "entropía", "profundidad", "overfitting"],
    },
    "regresion-logistica": {
      name: "Regresión logística",
      shortDescription:
        "Ajusta una frontera lineal que separa dos clases y observa cómo evoluciona la log-loss.",
      relatedConcepts: [
        "función sigmoide",
        "log-loss",
        "descenso de gradiente",
        "escalado de features",
      ],
    },
    "k-means": {
      name: "K-Means",
      shortDescription:
        "Ejecuta iteración a iteración un algoritmo de clustering y observa cómo se mueven los centroides.",
      relatedConcepts: ["centroides", "inercia", "inicialización", "elección de k"],
    },
    "tfidf-similitud": {
      name: "Similitud de textos con TF-IDF",
      shortDescription:
        "Compara dos textos y observa su representación vectorial y su similitud del coseno.",
      relatedConcepts: ["tokenización", "TF-IDF", "similitud del coseno"],
    },
  },
  en: {
    "regresion-lineal": {
      name: "Linear regression",
      shortDescription:
        "Fit a line to a set of points and watch how the mean squared error changes.",
      relatedConcepts: ["loss function", "gradient descent", "outliers", "regularization"],
    },
    knn: {
      name: "K-Nearest Neighbors",
      shortDescription:
        "Classify a new point based on its nearest neighbors and see the effect of k.",
      relatedConcepts: ["distance", "feature scaling", "inference cost"],
    },
    "arbol-decision": {
      name: "Decision tree",
      shortDescription:
        "Visualize how the data space gets split and how the tree grows in parallel.",
      relatedConcepts: ["Gini", "entropy", "depth", "overfitting"],
    },
    "regresion-logistica": {
      name: "Logistic regression",
      shortDescription:
        "Fit a linear boundary that separates two classes and watch the log loss evolve.",
      relatedConcepts: ["sigmoid function", "log loss", "gradient descent", "feature scaling"],
    },
    "k-means": {
      name: "K-Means",
      shortDescription:
        "Run a clustering algorithm iteration by iteration and watch the centroids move.",
      relatedConcepts: ["centroids", "inertia", "initialization", "choosing k"],
    },
    "tfidf-similitud": {
      name: "Text similarity with TF-IDF",
      shortDescription:
        "Compare two texts and see their vector representation and cosine similarity.",
      relatedConcepts: ["tokenization", "TF-IDF", "cosine similarity"],
    },
  },
};

function buildDemo(meta: DemoMeta, locale: Locale): Demo {
  return { ...meta, ...demoContent[locale][meta.slug] };
}

export function getDemos(locale: Locale): Demo[] {
  return demoMeta.map((meta) => buildDemo(meta, locale));
}

export function getDemoBySlug(slug: string, locale: Locale): Demo | undefined {
  const meta = demoMeta.find((candidate) => candidate.slug === slug);
  return meta ? buildDemo(meta, locale) : undefined;
}

export function getFeaturedDemos(locale: Locale): Demo[] {
  return getDemos(locale).filter((demo) => demo.featured);
}
