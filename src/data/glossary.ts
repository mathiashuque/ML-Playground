import { getDemos } from "./demos";
import { getFundamentals } from "./fundamentals";
import type { Demo } from "@/types/demo";
import type { Locale } from "@/i18n/config";
import algorithmTermsEn from "@/i18n/messages/en/glossary-terms.json";
import algorithmTermsEs from "@/i18n/messages/es/glossary-terms.json";

export interface GlossaryEntry {
  term: string;
  slug: string;
  definition: string;
  demoSlugs: string[];
  bullets?: string[];
  example?: { title: string; code: string };
  seeAlso?: { label: string; href: string }[];
}

interface AlgorithmTerm extends Pick<GlossaryEntry, "term" | "bullets" | "example" | "seeAlso"> {
  /** Anchor shared by both languages. */
  id: string;
  short: string;
  definition: string;
}

const ALGORITHM_TERMS: Record<Locale, AlgorithmTerm[]> = {
  es: algorithmTermsEs.terms,
  en: algorithmTermsEn.terms,
};

/**
 * Anchor id for a glossary term. Lowercases, strips accents and collapses
 * anything that isn't a letter or digit into a single hyphen, so `/glosario`
 * anchors and demo links stay in sync without hand-maintaining slugs
 * alongside each term.
 */
export function glossarySlug(term: string): string {
  return term
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Anchor id of a term on the glossary page: its shared id if it has one, else its slug. */
export function glossaryAnchor(term: string, locale: Locale): string {
  return ALGORITHM_TERMS[locale].find((entry) => entry.term === term)?.id ?? glossarySlug(term);
}

const DEFINITIONS: Record<Locale, Record<string, string>> = {
  es: {
    "función de pérdida":
      "Función que mide qué tan lejos están las predicciones de un modelo de los valores reales; entrenar es, casi siempre, minimizarla. Regresión lineal usa el error cuadrático medio.",
    "descenso de gradiente":
      "Algoritmo iterativo que ajusta los parámetros de un modelo dando pasos en la dirección que más reduce la función de pérdida, controlado por una tasa de aprendizaje.",
    outliers:
      "Puntos atípicos que se alejan mucho del resto del dataset. Pueden distorsionar un ajuste (como el de regresión lineal) mucho más de lo que su cantidad sugeriría.",
    regularización:
      "Penalización añadida a una función de pérdida para desalentar modelos demasiado complejos y reducir overfitting, a costa de sesgo adicional.",
    distancia:
      "Medida numérica de qué tan lejos están dos puntos en el espacio de features. KNN clasifica según la distancia (euclídea o Manhattan) a los puntos de entrenamiento más cercanos.",
    "escalado de features":
      "Transformar las features para que compartan una escala comparable (por ejemplo, estandarizando a media 0 y desviación 1) antes de medir distancias, para que ninguna domine el resultado solo por su unidad de medida.",
    "coste de inferencia":
      "Trabajo computacional que exige predecir sobre un punto nuevo. En KNN por fuerza bruta crece con el tamaño del dataset de entrenamiento, a diferencia de modelos que precalculan una regla fija en el entrenamiento.",
    Gini:
      "Índice de impureza que mide qué tan mezcladas están las clases en un nodo de un árbol de decisión; CART elige en cada split la división que más reduce la impureza Gini ponderada.",
    entropía:
      "Medida alternativa a Gini de la impureza de un nodo, basada en teoría de la información; ambas buscan el mismo tipo de split, con una fórmula distinta.",
    profundidad:
      "Cantidad de niveles de un árbol de decisión desde la raíz hasta su hoja más lejana. Acotarla es una de las formas más simples de limitar el overfitting de un árbol.",
    overfitting:
      "Cuando un modelo aprende el ruido y las particularidades del set de entrenamiento en vez del patrón general, y por eso generaliza mal a datos nuevos.",
    centroides:
      "Puntos que representan el centro de cada cluster en K-Means, calculados como la media de los puntos asignados a ese cluster; se recalculan en cada iteración.",
    inercia:
      "Suma de las distancias al cuadrado de cada punto a su centroide asignado en K-Means; una medida de qué tan compactos son los clusters resultantes, usada para comparar corridas o elegir k.",
    inicialización:
      "Elección de las posiciones iniciales de los centroides en K-Means, antes de la primera iteración. Una mala inicialización puede llevar a una convergencia en un óptimo local pobre.",
    "elección de k":
      "Decidir cuántos clusters buscar en K-Means antes de correr el algoritmo — a diferencia de KNN, k aquí no tiene una respuesta correcta única y suele apoyarse en heurísticas como el método del codo.",
    tokenización:
      "Dividir un texto en unidades más pequeñas (tokens, típicamente palabras) antes de procesarlo. El primer paso de TF-IDF sobre cualquier documento.",
    "TF-IDF":
      "Term Frequency–Inverse Document Frequency: pondera cada término por cuánto aparece en un documento (TF) frente a cuántos documentos lo contienen en la colección (IDF), para dar más peso a los términos distintivos.",
    "similitud del coseno":
      "Medida de similitud entre dos vectores basada en el ángulo entre ellos, no en su magnitud; TF-IDF la usa para comparar documentos representados como vectores de términos.",
    underfitting:
      "Cuando un modelo es demasiado simple para capturar el patrón real de los datos, y por eso falla tanto en entrenamiento como en test — lo opuesto de overfitting.",
    "validación cruzada":
      "Técnica para estimar qué tan bien generaliza un modelo dividiendo los datos en varios subconjuntos y rotando cuál se usa como test, en vez de depender de una sola partición train/test.",
    métricas:
      "Números que resumen el desempeño de un modelo de clasificación a partir de la matriz de confusión — accuracy, precision, recall, F1, entre otras — cada una sensible a un tipo distinto de error.",
    "función sigmoide":
      "Función que comprime cualquier número real al intervalo (0, 1), con forma de S: σ(z) = 1 / (1 + e⁻ᶻ). La regresión logística la usa para convertir una combinación lineal de features en una probabilidad.",
    "log-loss":
      "Entropía cruzada binaria: función de pérdida para clasificación que penaliza con más fuerza una predicción confiada y equivocada que una insegura y equivocada. La regresión logística la minimiza por descenso de gradiente.",
  },
  en: {
    "loss function":
      "A function that measures how far a model's predictions are from the real values; training is, almost always, minimizing it. Linear regression uses mean squared error.",
    "gradient descent":
      "An iterative algorithm that adjusts a model's parameters by taking steps in the direction that most reduces the loss function, controlled by a learning rate.",
    outliers:
      "Points that sit far from the rest of the dataset. They can distort a fit (like linear regression's) far more than their count would suggest.",
    regularization:
      "A penalty added to a loss function to discourage overly complex models and reduce overfitting, at the cost of extra bias.",
    distance:
      "A numeric measure of how far apart two points are in feature space. KNN classifies based on the distance (Euclidean or Manhattan) to the nearest training points.",
    "feature scaling":
      "Transforming features so they share a comparable scale (for example, standardizing to mean 0 and standard deviation 1) before measuring distances, so no single feature dominates the result just because of its unit.",
    "inference cost":
      "The computational work required to predict on a new point. In brute-force KNN it grows with the size of the training dataset, unlike models that precompute a fixed rule during training.",
    Gini:
      "An impurity index that measures how mixed the classes are at a decision tree node; CART picks, at each split, the division that most reduces weighted Gini impurity.",
    entropy:
      "An alternative to Gini for measuring a node's impurity, based on information theory; both look for the same kind of split, with a different formula.",
    depth:
      "The number of levels in a decision tree from the root to its farthest leaf. Bounding it is one of the simplest ways to limit a tree's overfitting.",
    overfitting:
      "When a model learns the noise and quirks of the training set instead of the general pattern, and so generalizes poorly to new data.",
    centroids:
      "Points that represent the center of each cluster in K-Means, computed as the mean of the points assigned to that cluster; recalculated on every iteration.",
    inertia:
      "The sum of squared distances from each point to its assigned centroid in K-Means; a measure of how compact the resulting clusters are, used to compare runs or choose k.",
    initialization:
      "The choice of initial centroid positions in K-Means, before the first iteration. A bad initialization can lead to convergence on a poor local optimum.",
    "choosing k":
      "Deciding how many clusters to look for in K-Means before running the algorithm — unlike KNN, k here has no single correct answer and usually relies on heuristics like the elbow method.",
    tokenization:
      "Splitting a text into smaller units (tokens, typically words) before processing it. The first step of TF-IDF on any document.",
    "TF-IDF":
      "Term Frequency–Inverse Document Frequency: weighs each term by how often it appears in a document (TF) versus how many documents in the collection contain it (IDF), to give more weight to distinctive terms.",
    "cosine similarity":
      "A similarity measure between two vectors based on the angle between them, not their magnitude; TF-IDF uses it to compare documents represented as term vectors.",
    underfitting:
      "When a model is too simple to capture the real pattern in the data, and so fails on both training and test — the opposite of overfitting.",
    "cross-validation":
      "A technique to estimate how well a model generalizes by splitting the data into several subsets and rotating which one is used as the test set, instead of relying on a single train/test split.",
    metrics:
      "Numbers that summarize a classification model's performance from the confusion matrix — accuracy, precision, recall, F1, among others — each sensitive to a different kind of error.",
    "sigmoid function":
      "A function that squashes any real number into the (0, 1) interval, shaped like an S: σ(z) = 1 / (1 + e⁻ᶻ). Logistic regression uses it to turn a linear combination of features into a probability.",
    "log loss":
      "Binary cross-entropy: a classification loss function that penalizes a confident, wrong prediction more heavily than an unsure, wrong one. Logistic regression minimizes it via gradient descent.",
  },
};

function glossarySources(locale: Locale): Demo[] {
  return [...getDemos(locale), getFundamentals(locale)];
}

export function demosForTerm(term: string, locale: Locale): Demo[] {
  return glossarySources(locale).filter((source) => source.relatedConcepts.includes(term));
}

export function getGlossary(locale: Locale): GlossaryEntry[] {
  const algorithmTerms = new Map(ALGORITHM_TERMS[locale].map((entry) => [entry.term, entry]));
  const uniqueTerms = Array.from(
    new Set([
      ...glossarySources(locale).flatMap((source) => source.relatedConcepts),
      ...algorithmTerms.keys(),
    ]),
  ).sort((a, b) => a.localeCompare(b, locale));

  return uniqueTerms.map((term) => {
    const algorithmTerm = algorithmTerms.get(term);
    const definition = algorithmTerm
      ? `${algorithmTerm.short} ${algorithmTerm.definition}`
      : DEFINITIONS[locale][term];
    if (!definition) {
      throw new Error(`Missing glossary definition for term: "${term}" (${locale})`);
    }
    return {
      term,
      slug: glossaryAnchor(term, locale),
      definition,
      demoSlugs: demosForTerm(term, locale).map((demo) => demo.slug),
      bullets: algorithmTerm?.bullets,
      example: algorithmTerm?.example,
      seeAlso: algorithmTerm?.seeAlso,
    };
  });
}
