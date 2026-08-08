import { demos } from "./demos";
import { fundamentals } from "./fundamentals";
import type { Demo } from "@/types/demo";

export interface GlossaryEntry {
  term: string;
  slug: string;
  definition: string;
  demoSlugs: string[];
}

/**
 * Anchor id for a glossary term. Lowercases, strips accents and collapses
 * anything that isn't a letter or digit into a single hyphen, so `/glosario`
 * anchors and demo links stay in sync without hand-maintaining slugs
 * alongside each term.
 */
export function glossarySlug(term: string): string {
  return term
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const DEFINITIONS: Record<string, string> = {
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
};

const glossarySources = [...demos, fundamentals];

const uniqueTerms = Array.from(
  new Set(glossarySources.flatMap((source) => source.relatedConcepts)),
).sort((a, b) => a.localeCompare(b, "es"));

export function demosForTerm(term: string): Demo[] {
  return glossarySources.filter((source) => source.relatedConcepts.includes(term));
}

export const glossary: GlossaryEntry[] = uniqueTerms.map((term) => {
  const definition = DEFINITIONS[term];
  if (!definition) {
    throw new Error(`Missing glossary definition for term: "${term}"`);
  }
  return {
    term,
    slug: glossarySlug(term),
    definition,
    demoSlugs: demosForTerm(term).map((demo) => demo.slug),
  };
});
