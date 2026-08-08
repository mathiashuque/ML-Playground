import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";

interface TermCard {
  term: ReactNode;
  formula?: string;
  body: ReactNode;
}

interface EducationalCaseContent {
  label: string;
  description: string;
}

interface KnnContent {
  algorithmSummary: { what: string; useCase: string };
  intro: ReactNode;
  section1Title: string;
  lazyLearning: TermCard;
  inferenceCost: TermCard;
  inferenceCostTooltipLabel: string;
  inferenceCostTooltipText: string;
  tieBreakNote: { label: string; body: ReactNode };
  section2Title: string;
  predictionEffectiveK: TermCard;
  votes: TermCard;
  votesTooltipLabel: string;
  votesTooltipText: string;
  scalingNote: { label: string; body: ReactNode };
  section3Title: string;
  arbitraryBoundaries: TermCard;
  costGrowsWithN: TermCard;
  sensitiveToK: TermCard;
  sensitiveToScale: TermCard;
  wikipediaLink: string;
  scikitLearnLink: string;

  educationalCases: {
    smallK: EducationalCaseContent;
    largeK: EducationalCaseContent;
    differentScalesRaw: EducationalCaseContent;
    differentScalesScaled: EducationalCaseContent;
    concentricCircles: EducationalCaseContent;
    voteTie: EducationalCaseContent;
  };

  kExceedsDatasetMessage: (k: number, datasetSize: number) => string;
  classificationResultTitle: string;
  metricLabels: {
    prediction: string;
    effectiveK: string;
    votes: string;
    metric: string;
    scaling: string;
  };
  predictionValue: (label: number) => string;
  limitedByDatasetSize: string;
  votesDescription: string;
  euclidean: string;
  manhattan: string;
  scalingOn: string;
  scalingOff: string;
  classVoteEntry: (label: number, count: number) => string;
  nearestNeighborsHeading: string;
  csvFilename: (seed: number, date: string) => string;
  csvHeaders: string[];

  datasetGenerationTitle: string;
  datasetGenerationBody: string;
  seedLabel: string;
  seedDisabledDescription: string;
  seedDescription: string;
  datasetLabel: string;
  datasetOptions: { blobs: string; circles: string; iris: string };
  irisDescription: string;
  pointsPerGroupLabel: string;
  spreadLabel: string;
  spreadDescription: string;
  xScaleLabel: string;
  xScaleDescription: string;
  newSeedButton: string;
  classificationHeading: string;
  kLabel: string;
  kDescription: string;
  distanceMetricLegend: string;
  standardizeCheckboxLabel: string;
  queryPointHeading: string;
  xLabel: string;
  yLabel: string;
  resetQueryButton: string;
  educationalCasesHeading: string;
  datasetRegeneratedAnnouncement: string;
  queryResetAnnouncement: string;
  educationalCaseAppliedAnnouncement: (label: string) => string;

  chartTitle: string;
  chartSummaryEmpty: string;
  chartSummary: (
    trainingCount: number,
    classCount: number,
    k: number,
    limited: number | null,
    queryX: string,
    queryY: string,
    predictedLabel: number,
  ) => string;
  classLabel: (label: number) => string;
  queryPointLabel: string;
  chartCaption: (neighborCount: number) => string;

  neighborsTableCaption: string;
  columnHeaders: { rank: string; x: string; y: string; class: string; distance: string };
  noNeighborsMessage: string;
}

const es: KnnContent = {
  algorithmSummary: {
    what: "Clasifica un punto nuevo copiando la clase mayoritaria entre sus k vecinos más parecidos, sin ajustar ningún parámetro de antemano.",
    useCase:
      "Clasificación rápida de implementar cuando hay suficientes datos de ejemplo a mano y la relación entre features y clase es demasiado irregular para modelarla con una fórmula.",
  },
  intro: (
    <>
      Clasifica un punto nuevo votando la clase mayoritaria entre sus <code>k</code> vecinos más
      cercanos. Dataset <strong>sintético</strong>.
    </>
  ),
  section1Title: "Votación entre vecinos",
  lazyLearning: {
    term: "Lazy learning",
    body: "No hay entrenamiento: el «modelo» es el dataset completo, y todo el trabajo ocurre al clasificar.",
  },
  inferenceCost: {
    term: "Coste de inferencia",
    formula: "O(n) + O(n log n)",
    body: (
      <>
        Calcular y ordenar distancias contra los <code>n</code> puntos de entrenamiento, por
        consulta.
      </>
    ),
  },
  inferenceCostTooltipLabel: "Por qué la frontera no recalcula el escalador por celda",
  inferenceCostTooltipText:
    "Fijar el escalador una sola vez por configuración evita repetir un trabajo O(n) idéntico en cada celda de la cuadrícula; ordenar las distancias sigue siendo por celda porque cada celda es una clasificación distinta.",
  tieBreakNote: {
    label: "Desempate",
    body: "Ante un empate de votos, gana la clase del vecino individual más cercano — nunca el orden de iteración. Ver caso «Empate de votos».",
  },
  section2Title: "Qué muestra cada métrica",
  predictionEffectiveK: {
    term: "Predicción / k efectivo",
    body: (
      <>
        La clase mayoritaria y cuántos vecinos participaron realmente (menos que <code>k</code>{" "}
        solo si el dataset tiene menos puntos).
      </>
    ),
  },
  votes: {
    term: "Votos",
    body: (
      <>
        Cuántos de los <code>k</code> vecinos pertenecen a cada clase.
      </>
    ),
  },
  votesTooltipLabel: "Distancia mostrada vs. distancia usada",
  votesTooltipText:
    "La tabla de vecinos siempre muestra la misma distancia que la clasificación usó: si el escalado está activado, es la distancia entre puntos ya estandarizados.",
  scalingNote: {
    label: "Escalado",
    body: "Sin estandarizar, la feature de mayor rango domina la distancia aunque no sea más relevante — ver caso «Escalas distintas».",
  },
  section3Title: "Ventajas y límites",
  arbitraryBoundaries: {
    term: "Fronteras arbitrarias",
    body: "No paramétrico: aprende formas complejas sin asumir una función — ver «Círculos concéntricos».",
  },
  costGrowsWithN: {
    term: "Coste crece con n",
    body: "Cada predicción recorre todo el dataset, que debe mantenerse en memoria.",
  },
  sensitiveToK: {
    term: "Sensible a k",
    body: "k pequeño persigue ruido (alta varianza); k grande suaviza de más (alto sesgo) — ver «k pequeño» / «k grande».",
  },
  sensitiveToScale: {
    term: "Sensible a la escala",
    body: "Depende de una distancia geométrica: estandarizar es casi siempre necesario.",
  },
  wikipediaLink: "K-nearest neighbors algorithm — Wikipedia",
  scikitLearnLink: "scikit-learn — Nearest Neighbors user guide",

  educationalCases: {
    smallK: {
      label: "k pequeño, sensible al ruido",
      description: "k=1 con dispersión alta: la frontera se vuelve irregular y persigue cada punto ruidoso.",
    },
    largeK: {
      label: "k grande, sobre-suavizado",
      description: "Mismo dataset con k=25: la frontera se aplana y pierde estructura local.",
    },
    differentScalesRaw: {
      label: "Escalas distintas, sin normalizar",
      description: "x se estira ×8 y el escalado está desactivado: la distancia queda dominada por x.",
    },
    differentScalesScaled: {
      label: "Escalas distintas, normalizadas",
      description: "El mismo dataset con escalado activado: la predicción cambia al corregir la distorsión.",
    },
    concentricCircles: {
      label: "Círculos concéntricos",
      description: "Dos anillos: una frontera local (k pequeño) separa mejor que una frontera lineal.",
    },
    voteTie: {
      label: "Empate de votos",
      description: "k=4 con un empate 2-2 entre dos clases: gana la clase con el vecino individual más cercano.",
    },
  },

  kExceedsDatasetMessage: (k, datasetSize) =>
    `k=${k} supera el tamaño del dataset (${datasetSize} puntos): se usan los ${datasetSize} disponibles como k efectivo.`,
  classificationResultTitle: "Resultado de la clasificación",
  metricLabels: {
    prediction: "Predicción",
    effectiveK: "k efectivo",
    votes: "Votos",
    metric: "Métrica",
    scaling: "Escalado",
  },
  predictionValue: (label) => `Clase ${label}`,
  limitedByDatasetSize: "Limitado por el tamaño del dataset.",
  votesDescription: "Recuento de vecinos por clase entre los k seleccionados.",
  euclidean: "Euclídea",
  manhattan: "Manhattan",
  scalingOn: "Activado",
  scalingOff: "Desactivado",
  classVoteEntry: (label, count) => `clase ${label}: ${count}`,
  nearestNeighborsHeading: "Vecinos más cercanos",
  csvFilename: (seed, date) => `knn-vecinos-seed-${seed}-${date}.csv`,
  csvHeaders: ["posicion", "x", "y", "clase", "distancia"],

  datasetGenerationTitle: "Generación del dataset",
  datasetGenerationBody:
    "Cambiar estos controles genera un dataset sintético nuevo. KNN no tiene una fase de entrenamiento: cada cambio se refleja de inmediato en la clasificación.",
  seedLabel: "Seed",
  seedDisabledDescription: "Sin efecto: Iris es un dataset real fijo, no generado.",
  seedDescription: "Semilla del generador determinista.",
  datasetLabel: "Dataset",
  datasetOptions: {
    blobs: "Blobs (3 clases)",
    circles: "Círculos concéntricos (2 clases)",
    iris: "Iris (real, 3 clases)",
  },
  irisDescription:
    "Dataset real de Fisher (1936), 150 flores, 3 especies — largo y ancho de pétalo en cm. Los controles de generación (seed, puntos por grupo, dispersión, escala de x) no aplican mientras este dataset está activo.",
  pointsPerGroupLabel: "Puntos por grupo",
  spreadLabel: "Dispersión",
  spreadDescription: "Desviación estándar del ruido gaussiano de cada grupo.",
  xScaleLabel: "Escala de x",
  xScaleDescription: "Estira x para simular una feature medida en otra unidad que y.",
  newSeedButton: "Nueva seed",
  classificationHeading: "Clasificación",
  kLabel: "k",
  kDescription: "Cantidad de vecinos consultados.",
  distanceMetricLegend: "Métrica de distancia",
  standardizeCheckboxLabel: "Estandarizar features antes de medir distancia",
  queryPointHeading: "Punto de consulta",
  xLabel: "x",
  yLabel: "y",
  resetQueryButton: "Restablecer punto de consulta",
  educationalCasesHeading: "Casos educativos",
  datasetRegeneratedAnnouncement: "Dataset regenerado.",
  queryResetAnnouncement: "Punto de consulta restablecido.",
  educationalCaseAppliedAnnouncement: (label) => `Configuración de ejemplo aplicada: ${label}.`,

  chartTitle: "Puntos de entrenamiento, punto de consulta y frontera de decisión",
  chartSummaryEmpty: "Sin puntos de entrenamiento todavía.",
  chartSummary: (trainingCount, classCount, k, limited, queryX, queryY, predictedLabel) =>
    `${trainingCount} puntos de entrenamiento en ${classCount} clases. Con k=${k}` +
    (limited !== null ? ` (limitado a ${limited} por el tamaño del dataset)` : "") +
    `, el punto de consulta (${queryX}, ${queryY}) se clasifica como clase ${predictedLabel}.`,
  classLabel: (label) => `Clase ${label}`,
  queryPointLabel: "Punto de consulta",
  chartCaption: (neighborCount) =>
    `Los ${neighborCount} vecinos usados en la votación se marcan con un anillo de acento y una línea discontinua hacia el punto de consulta. La región sombreada usa el color de cada clase para mostrar la frontera de decisión.`,

  neighborsTableCaption:
    "Vecinos más cercanos ordenados por distancia ascendente, con su clase y si su voto coincide con la predicción final.",
  columnHeaders: { rank: "#", x: "x", y: "y", class: "Clase", distance: "Distancia" },
  noNeighborsMessage: "Sin vecinos: el dataset de entrenamiento está vacío.",
};

const en: KnnContent = {
  algorithmSummary: {
    what: "Classifies a new point by copying the majority class among its k most similar neighbors, without fitting any parameters beforehand.",
    useCase:
      "Quick to implement classification when there's enough example data on hand and the relationship between features and class is too irregular to model with a formula.",
  },
  intro: (
    <>
      Classifies a new point by voting the majority class among its <code>k</code> nearest
      neighbors. <strong>Synthetic</strong> dataset.
    </>
  ),
  section1Title: "Voting among neighbors",
  lazyLearning: {
    term: "Lazy learning",
    body: "No training: the “model” is the entire dataset, and all the work happens at classification time.",
  },
  inferenceCost: {
    term: "Inference cost",
    formula: "O(n) + O(n log n)",
    body: (
      <>
        Computing and sorting distances against the <code>n</code> training points, per query.
      </>
    ),
  },
  inferenceCostTooltipLabel: "Why the boundary doesn't recompute the scaler per cell",
  inferenceCostTooltipText:
    "Fitting the scaler once per configuration avoids repeating identical O(n) work in every grid cell; sorting distances is still done per cell because each cell is a separate classification.",
  tieBreakNote: {
    label: "Tie-breaking",
    body: "In a vote tie, the class of the single closest neighbor wins — never iteration order. See the “Vote tie” case.",
  },
  section2Title: "What each metric shows",
  predictionEffectiveK: {
    term: "Prediction / effective k",
    body: (
      <>
        The majority class and how many neighbors actually took part (less than <code>k</code>{" "}
        only if the dataset has fewer points).
      </>
    ),
  },
  votes: {
    term: "Votes",
    body: (
      <>
        How many of the <code>k</code> neighbors belong to each class.
      </>
    ),
  },
  votesTooltipLabel: "Displayed distance vs. used distance",
  votesTooltipText:
    "The neighbors table always shows the same distance the classification used: if scaling is on, that's the distance between already-standardized points.",
  scalingNote: {
    label: "Scaling",
    body: "Without standardizing, the feature with the largest range dominates the distance even if it isn't more relevant — see the “Different scales” case.",
  },
  section3Title: "Strengths and limits",
  arbitraryBoundaries: {
    term: "Arbitrary boundaries",
    body: "Non-parametric: learns complex shapes without assuming a function — see “Concentric circles.”",
  },
  costGrowsWithN: {
    term: "Cost grows with n",
    body: "Every prediction scans the whole dataset, which must be kept in memory.",
  },
  sensitiveToK: {
    term: "Sensitive to k",
    body: "Small k chases noise (high variance); large k over-smooths (high bias) — see “Small k” / “Large k.”",
  },
  sensitiveToScale: {
    term: "Sensitive to scale",
    body: "Depends on a geometric distance: standardizing is almost always necessary.",
  },
  wikipediaLink: "K-nearest neighbors algorithm — Wikipedia",
  scikitLearnLink: "scikit-learn — Nearest Neighbors user guide",

  educationalCases: {
    smallK: {
      label: "Small k, sensitive to noise",
      description: "k=1 with high spread: the boundary becomes jagged and chases every noisy point.",
    },
    largeK: {
      label: "Large k, over-smoothed",
      description: "Same dataset with k=25: the boundary flattens out and loses local structure.",
    },
    differentScalesRaw: {
      label: "Different scales, not normalized",
      description: "x is stretched ×8 and scaling is off: the distance ends up dominated by x.",
    },
    differentScalesScaled: {
      label: "Different scales, normalized",
      description: "Same dataset with scaling on: the prediction changes once the distortion is corrected.",
    },
    concentricCircles: {
      label: "Concentric circles",
      description: "Two rings: a local boundary (small k) separates them better than a linear one.",
    },
    voteTie: {
      label: "Vote tie",
      description: "k=4 with a 2-2 tie between two classes: the class with the closest single neighbor wins.",
    },
  },

  kExceedsDatasetMessage: (k, datasetSize) =>
    `k=${k} exceeds the dataset size (${datasetSize} points): the ${datasetSize} available are used as the effective k.`,
  classificationResultTitle: "Classification result",
  metricLabels: {
    prediction: "Prediction",
    effectiveK: "Effective k",
    votes: "Votes",
    metric: "Metric",
    scaling: "Scaling",
  },
  predictionValue: (label) => `Class ${label}`,
  limitedByDatasetSize: "Limited by dataset size.",
  votesDescription: "Count of neighbors per class among the selected k.",
  euclidean: "Euclidean",
  manhattan: "Manhattan",
  scalingOn: "On",
  scalingOff: "Off",
  classVoteEntry: (label, count) => `class ${label}: ${count}`,
  nearestNeighborsHeading: "Nearest neighbors",
  csvFilename: (seed, date) => `knn-neighbors-seed-${seed}-${date}.csv`,
  csvHeaders: ["rank", "x", "y", "class", "distance"],

  datasetGenerationTitle: "Dataset generation",
  datasetGenerationBody:
    "Changing these controls generates a new synthetic dataset. KNN has no training phase: every change is reflected immediately in the classification.",
  seedLabel: "Seed",
  seedDisabledDescription: "No effect: Iris is a fixed real dataset, not generated.",
  seedDescription: "Seed for the deterministic generator.",
  datasetLabel: "Dataset",
  datasetOptions: {
    blobs: "Blobs (3 classes)",
    circles: "Concentric circles (2 classes)",
    iris: "Iris (real, 3 classes)",
  },
  irisDescription:
    "Fisher's real dataset (1936), 150 flowers, 3 species — petal length and width in cm. The generation controls (seed, points per group, spread, x scale) don't apply while this dataset is active.",
  pointsPerGroupLabel: "Points per group",
  spreadLabel: "Spread",
  spreadDescription: "Standard deviation of each group's Gaussian noise.",
  xScaleLabel: "x scale",
  xScaleDescription: "Stretches x to simulate a feature measured in a different unit than y.",
  newSeedButton: "New seed",
  classificationHeading: "Classification",
  kLabel: "k",
  kDescription: "Number of neighbors queried.",
  distanceMetricLegend: "Distance metric",
  standardizeCheckboxLabel: "Standardize features before measuring distance",
  queryPointHeading: "Query point",
  xLabel: "x",
  yLabel: "y",
  resetQueryButton: "Reset query point",
  educationalCasesHeading: "Educational cases",
  datasetRegeneratedAnnouncement: "Dataset regenerated.",
  queryResetAnnouncement: "Query point reset.",
  educationalCaseAppliedAnnouncement: (label) => `Example configuration applied: ${label}.`,

  chartTitle: "Training points, query point, and decision boundary",
  chartSummaryEmpty: "No training points yet.",
  chartSummary: (trainingCount, classCount, k, limited, queryX, queryY, predictedLabel) =>
    `${trainingCount} training points across ${classCount} classes. With k=${k}` +
    (limited !== null ? ` (limited to ${limited} due to dataset size)` : "") +
    `, the query point (${queryX}, ${queryY}) is classified as class ${predictedLabel}.`,
  classLabel: (label) => `Class ${label}`,
  queryPointLabel: "Query point",
  chartCaption: (neighborCount) =>
    `The ${neighborCount} neighbors used in the vote are marked with an accent ring and a dashed line to the query point. The shaded region uses each class's color to show the decision boundary.`,

  neighborsTableCaption:
    "Nearest neighbors sorted by ascending distance, with their class and whether their vote matches the final prediction.",
  columnHeaders: { rank: "#", x: "x", y: "y", class: "Class", distance: "Distance" },
  noNeighborsMessage: "No neighbors: the training dataset is empty.",
};

const content: Record<Locale, KnnContent> = { es, en };

export function getKnnContent(locale: Locale): KnnContent {
  return content[locale];
}
