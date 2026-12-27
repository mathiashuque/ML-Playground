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
    slug: "bubble-sort",
    area: "sorting",
    difficulty: "principiante",
    status: "disponible",
    featured: false,
  },
  {
    slug: "selection-sort",
    area: "sorting",
    difficulty: "principiante",
    status: "disponible",
    featured: false,
  },
  {
    slug: "insertion-sort",
    area: "sorting",
    difficulty: "principiante",
    status: "disponible",
    featured: false,
  },
  {
    slug: "merge-sort",
    area: "sorting",
    difficulty: "intermedio",
    status: "disponible",
    featured: false,
  },
  {
    slug: "quick-sort",
    area: "sorting",
    difficulty: "intermedio",
    status: "disponible",
    featured: true,
  },
  {
    slug: "heap-sort",
    area: "sorting",
    difficulty: "intermedio",
    status: "disponible",
    featured: false,
  },
  {
    slug: "bfs",
    area: "pathfinding",
    difficulty: "principiante",
    status: "disponible",
    featured: false,
  },
  {
    slug: "dfs",
    area: "pathfinding",
    difficulty: "principiante",
    status: "disponible",
    featured: false,
  },
  {
    slug: "dijkstra",
    area: "pathfinding",
    difficulty: "intermedio",
    status: "disponible",
    featured: false,
  },
  {
    slug: "astar",
    area: "pathfinding",
    difficulty: "avanzado",
    status: "disponible",
    featured: true,
  },
  {
    slug: "prim",
    area: "graphs",
    difficulty: "intermedio",
    status: "disponible",
    featured: true,
  },
  {
    slug: "kruskal",
    area: "graphs",
    difficulty: "intermedio",
    status: "disponible",
    featured: false,
  },
  {
    slug: "topological-sort",
    area: "graphs",
    difficulty: "intermedio",
    status: "disponible",
    featured: false,
  },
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
    "bubble-sort": {
      name: "Ordenamiento Burbuja",
      shortDescription:
        "Intercambia repetidamente elementos adyacentes hasta que estén ordenados.",
      relatedConcepts: ["Complejidad Temporal", "Ordenamiento Estable"],
    },
    "selection-sort": {
      name: "Ordenamiento por Selección",
      shortDescription:
        "Selecciona el elemento más pequeño restante y colócalo en orden.",
      relatedConcepts: ["Complejidad Temporal"],
    },
    "insertion-sort": {
      name: "Ordenamiento por Inserción",
      shortDescription:
        "Construye un prefijo ordenado insertando cada elemento en su lugar.",
      relatedConcepts: ["Complejidad Temporal", "Ordenamiento Estable"],
    },
    "merge-sort": {
      name: "Ordenamiento por Mezcla",
      shortDescription:
        "Divide, ordena subarreglos y luego los fusiona.",
      relatedConcepts: ["Complejidad Temporal", "Divide y Vencerás", "Ordenamiento Estable"],
    },
    "quick-sort": {
      name: "Ordenamiento Rápido",
      shortDescription:
        "Particiona alrededor de un pivote y luego ordena recursivamente.",
      relatedConcepts: ["Complejidad Temporal", "Divide y Vencerás"],
    },
    "heap-sort": {
      name: "Ordenamiento por Heap (Heapsort)",
      shortDescription:
        "Construye un max-heap y luego mueve repetidamente el máximo al final.",
      relatedConcepts: ["Complejidad Temporal"],
    },
    bfs: {
      name: "Búsqueda en Anchura",
      shortDescription:
        "Recorre el grafo nivel por nivel usando una cola.",
      relatedConcepts: ["Complejidad Temporal", "Complejidad Espacial"],
    },
    dfs: {
      name: "Búsqueda en Profundidad",
      shortDescription:
        "Recorre el grafo en profundidad usando una pila o recursión.",
      relatedConcepts: ["Complejidad Temporal", "Complejidad Espacial"],
    },
    dijkstra: {
      name: "Algoritmo de Dijkstra",
      shortDescription:
        "Encuentra los caminos más cortos en grafos ponderados con pesos no negativos.",
      relatedConcepts: ["Complejidad Temporal", "Complejidad Espacial"],
    },
    astar: {
      name: "Búsqueda A*",
      shortDescription:
        "Búsqueda del camino más corto guiada por heurística para rutas más rápidas.",
      relatedConcepts: ["Complejidad Temporal", "Complejidad Espacial"],
    },
    prim: {
      name: "Algoritmo de Prim",
      shortDescription:
        "Construye un árbol generador mínimo agregando la arista más barata.",
      relatedConcepts: ["Complejidad Temporal", "Complejidad Espacial"],
    },
    kruskal: {
      name: "Algoritmo de Kruskal",
      shortDescription:
        "Construye un árbol generador mínimo ordenando aristas y uniendo conjuntos.",
      relatedConcepts: ["Complejidad Temporal", "Complejidad Espacial"],
    },
    "topological-sort": {
      name: "Ordenamiento Topológico",
      shortDescription:
        "Ordena los nodos en un DAG para que todas las aristas apunten hacia adelante.",
      relatedConcepts: ["Complejidad Temporal", "Complejidad Espacial"],
    },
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
    "bubble-sort": {
      name: "Bubble Sort",
      shortDescription:
        "Repeatedly swap adjacent elements until sorted.",
      relatedConcepts: ["Time Complexity", "Stable Sort"],
    },
    "selection-sort": {
      name: "Selection Sort",
      shortDescription:
        "Select the smallest remaining element and place it in order.",
      relatedConcepts: ["Time Complexity"],
    },
    "insertion-sort": {
      name: "Insertion Sort",
      shortDescription:
        "Build a sorted prefix by inserting each element into place.",
      relatedConcepts: ["Time Complexity", "Stable Sort"],
    },
    "merge-sort": {
      name: "Merge Sort",
      shortDescription:
        "Divide, sort subarrays, then merge them back together.",
      relatedConcepts: ["Time Complexity", "Divide and Conquer", "Stable Sort"],
    },
    "quick-sort": {
      name: "Quick Sort",
      shortDescription:
        "Partition around a pivot, then recursively sort partitions.",
      relatedConcepts: ["Time Complexity", "Divide and Conquer"],
    },
    "heap-sort": {
      name: "Heap Sort",
      shortDescription:
        "Builds a max-heap, then repeatedly moves the maximum element to the end.",
      relatedConcepts: ["Time Complexity"],
    },
    bfs: {
      name: "Breadth-First Search",
      shortDescription:
        "Traverse the graph level by level using a queue.",
      relatedConcepts: ["Time Complexity", "Space Complexity"],
    },
    dfs: {
      name: "Depth-First Search",
      shortDescription:
        "Traverse the graph depth-first using a stack/recursion.",
      relatedConcepts: ["Time Complexity", "Space Complexity"],
    },
    dijkstra: {
      name: "Dijkstra's Algorithm",
      shortDescription:
        "Find shortest paths in weighted graphs with non-negative weights.",
      relatedConcepts: ["Time Complexity", "Space Complexity"],
    },
    astar: {
      name: "A* Search",
      shortDescription:
        "Heuristic-guided shortest path search for faster routing.",
      relatedConcepts: ["Time Complexity", "Space Complexity"],
    },
    prim: {
      name: "Prim's Algorithm",
      shortDescription:
        "Grow a minimum spanning tree by adding the cheapest edge.",
      relatedConcepts: ["Time Complexity", "Space Complexity"],
    },
    kruskal: {
      name: "Kruskal's Algorithm",
      shortDescription:
        "Build a minimum spanning tree by sorting edges and unioning sets.",
      relatedConcepts: ["Time Complexity", "Space Complexity"],
    },
    "topological-sort": {
      name: "Topological Sort",
      shortDescription:
        "Order nodes in a DAG so all edges point forward.",
      relatedConcepts: ["Time Complexity", "Space Complexity"],
    },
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
