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

interface DecisionTreeContent {
  algorithmSummary: { what: string; useCase: string };
  intro: ReactNode;
  section1Title: string;
  giniImpurity: TermCard;
  giniTooltipLabel: string;
  giniTooltipText: string;
  gain: TermCard;
  recursionAndLeaves: TermCard;
  ensembleBagging: TermCard;
  outOfScopeNote: { label: string; body: ReactNode };
  section2Title: string;
  predictionDepthUsed: TermCard;
  leaves: TermCard;
  leavesTooltipLabel: string;
  leavesTooltipText: string;
  notGeneralizationNote: { label: string; body: ReactNode };
  section3Title: string;
  interpretable: TermCard;
  overfitting: TermCard;
  unstable: TermCard;
  rightAngleBoundaries: TermCard;
  wikipediaLink: string;
  scikitLearnLink: string;

  educationalCases: {
    insufficientDepth: EducationalCaseContent;
    reasonableDepth: EducationalCaseContent;
    excessiveDepth: EducationalCaseContent;
    concentricCircles: EducationalCaseContent;
    smallChangeInstability: EducationalCaseContent;
    baggingReducesVariance: EducationalCaseContent;
  };

  datasetRegeneratedAnnouncement: string;
  queryResetAnnouncement: string;
  educationalCaseAppliedAnnouncement: (label: string) => string;

  classificationResultTitle: string;
  metricLabels: { prediction: string; depthUsed: string; leaves: string; trainingAccuracy: string };
  predictionValue: (label: number) => string;
  depthUsedDescription: string;
  trainingAccuracyDescription: string;
  treeStructureHeading: string;
  treeStructureBody: string;
  compareHeading: string;
  compareBody: ReactNode;
  limitedTreeTitle: (depth: number) => string;
  deepTreeTitle: (depth: number) => string;
  trainingAccuracyLabel: (percent: string) => string;
  ensembleHeading: string;
  ensembleBody: (nTrees: number) => ReactNode;
  individualTreeTitle: (seed: number) => string;
  ensembleTreeTitle: (nTrees: number) => string;
  fullDatasetAccuracyLabel: (percent: string) => string;
  ensembleTrainingAccuracyLabel: (percent: string) => string;

  datasetGenerationTitle: string;
  datasetGenerationBody: string;
  seedLabel: string;
  seedDescription: string;
  datasetLabel: string;
  datasetOptions: { blobs: string; circles: string };
  pointsPerGroupLabel: string;
  spreadLabel: string;
  spreadDescription: string;
  newSeedButton: string;
  treeHyperparametersHeading: string;
  maxDepthLabel: string;
  maxDepthDescription: string;
  minSamplesSplitLabel: string;
  minSamplesSplitDescription: string;
  compareCheckboxLabel: string;
  baggingHeading: string;
  baggingBody: string;
  showEnsembleCheckboxLabel: string;
  nTreesLabel: string;
  nTreesDescription: string;
  bootstrapSeedLabel: string;
  bootstrapSeedDescription: string;
  queryPointHeading: string;
  xLabel: string;
  yLabel: string;
  resetQueryButton: string;
  educationalCasesHeading: string;

  chartTitleDefault: string;
  chartSummaryEmpty: string;
  chartSummary: (trainingCount: number, classCount: number, regionCount: number, queryX: string, queryY: string, predictedLabel: number) => string;
  classLabel: (label: number) => string;
  queryPointLabel: string;
  chartCaption: string;

  ensembleChartSummaryEmpty: string;
  ensembleChartSummary: (nTrees: number, queryX: string, queryY: string, predictedLabel: number) => string;

  diagramLeafTitle: (label: number) => string;
  diagramGiniN: (gini: string, n: number) => string;
  diagramClassCount: (label: number, count: number, percent: string) => string;
  diagramGiniNGain: (gini: string, n: number, gain: string) => string;
  diagramIfLeq: (feature: string, threshold: string) => string;
  diagramIfGt: (feature: string, threshold: string) => string;
}

const es: DecisionTreeContent = {
  algorithmSummary: {
    what: "Clasifica haciendo una serie de preguntas simples de sí/no sobre los datos (¿esta variable es mayor que X?), como un diagrama de flujo aprendido automáticamente.",
    useCase:
      "Cuando el modelo necesita ser interpretable — poder explicar la decisión como una secuencia de reglas legibles — y los datos tienen fronteras entre clases que no son líneas rectas.",
  },
  intro: (
    <>
      Divide el espacio de features en rectángulos mediante preguntas del tipo{" "}
      <code>¿x ≤ umbral?</code>. Dataset <strong>sintético</strong>.
    </>
  ),
  section1Title: "Cómo crece el árbol",
  giniImpurity: {
    term: "Impureza Gini",
    formula: "1 − Σ pᵢ²",
    body: "Qué tan mezcladas están las clases de un nodo. 0 es puro; cerca de 1 es equilibrio total.",
  },
  giniTooltipLabel: "Por qué Gini y no entropía",
  giniTooltipText:
    "Gini y entropía casi siempre eligen el mismo split en la práctica; Gini evita el logaritmo y es más barato de calcular, así que esta implementación educativa usa solo Gini.",
  gain: {
    term: "Ganancia",
    body: "Impureza del padre menos el promedio ponderado de los hijos. Se elige el umbral con mayor ganancia, probando cada feature.",
  },
  recursionAndLeaves: {
    term: "Recursión y hojas",
    body: "Cada hijo repite el proceso. Un nodo se vuelve hoja al ser puro, llegar a la profundidad máxima, o quedarse sin puntos suficientes.",
  },
  ensembleBagging: {
    term: "Ensamble (bagging)",
    body: "La sección opcional combina varios árboles sobre muestras bootstrap, votando la clase mayoritaria entre todos.",
  },
  outOfScopeNote: {
    label: "Fuera de esta demo",
    body: (
      <>
        La poda posterior a la construcción — recortar subárboles que no mejoran en validación —
        no está implementada; solo se controla el tamaño con <code>maxDepth</code>.
      </>
    ),
  },
  section2Title: "Qué muestra cada métrica",
  predictionDepthUsed: {
    term: "Predicción / profundidad usada",
    body: "La clase de la hoja donde cae la consulta, y la profundidad real construida (puede ser menor que el máximo).",
  },
  leaves: {
    term: "Hojas",
    body: "El número de regiones rectangulares en las que quedó dividido el espacio.",
  },
  leavesTooltipLabel: "Regiones exactas, no una cuadrícula muestreada",
  leavesTooltipText:
    "A diferencia de la frontera de KNN (pintada sobre una cuadrícula acotada), las regiones de un árbol son rectángulos exactos, calculados recorriendo el árbol.",
  notGeneralizationNote: {
    label: "No es generalización",
    body: "La precisión de entrenamiento mide solo los puntos usados para construir el árbol — un árbol profundo puede memorizarlos y llegar al 100% sin decir nada sobre datos nuevos (ver fundamentos).",
  },
  section3Title: "Ventajas y límites",
  interpretable: {
    term: "Interpretable",
    body: "Cada predicción se explica como una secuencia corta de preguntas, sin necesitar escalar features.",
  },
  overfitting: {
    term: "Overfitting",
    body: "Sin límites, puede aislar cada punto en su propia hoja — ver caso «Profundidad excesiva».",
  },
  unstable: {
    term: "Inestable",
    body: "Un cambio pequeño en los datos puede cambiar toda la estructura — ver «Inestabilidad ante un cambio pequeño».",
  },
  rightAngleBoundaries: {
    term: "Fronteras en ángulo recto",
    body: "Separar límites diagonales o circulares requiere muchas divisiones — ver «Círculos concéntricos».",
  },
  wikipediaLink: "Decision tree learning — Wikipedia",
  scikitLearnLink: "scikit-learn — Decision Trees user guide",

  educationalCases: {
    insufficientDepth: {
      label: "Profundidad insuficiente (underfitting)",
      description:
        "Con un solo nivel el árbol no alcanza a separar las tres clases: al menos dos quedan mezcladas en la misma hoja.",
    },
    reasonableDepth: {
      label: "Profundidad razonable",
      description: "El mismo dataset con una profundidad moderada: separa las clases sin fragmentarse en regiones diminutas.",
    },
    excessiveDepth: {
      label: "Profundidad excesiva (overfitting)",
      description:
        "Mismo dataset con la profundidad máxima: la precisión de entrenamiento sube, pero el árbol memoriza puntos individuales en vez de aprender estructura real.",
    },
    concentricCircles: {
      label: "Círculos concéntricos",
      description:
        "Un árbol solo corta con líneas horizontales y verticales: aproximar una frontera circular exige muchos escalones pequeños, a diferencia de la frontera local de KNN.",
    },
    smallChangeInstability: {
      label: "Inestabilidad ante un cambio pequeño",
      description:
        "Con esta profundidad, prueba el botón «Nueva seed»: el mismo problema produce una estructura de árbol completamente distinta. Es la alta varianza de los árboles profundos.",
    },
    baggingReducesVariance: {
      label: "Bagging reduce la varianza",
      description:
        "Mismo dataset inestable que el caso anterior, pero con el ensamble activado: compara los dos árboles bootstrap individuales (muy distintos entre sí) contra la frontera del ensamble, mucho más estable.",
    },
  },

  datasetRegeneratedAnnouncement: "Dataset regenerado.",
  queryResetAnnouncement: "Punto de consulta restablecido.",
  educationalCaseAppliedAnnouncement: (label) => `Configuración de ejemplo aplicada: ${label}.`,

  classificationResultTitle: "Resultado de la clasificación",
  metricLabels: {
    prediction: "Predicción",
    depthUsed: "Profundidad usada",
    leaves: "Hojas",
    trainingAccuracy: "Precisión de entrenamiento",
  },
  predictionValue: (label) => `Clase ${label}`,
  depthUsedDescription: "Puede ser menor que la profundidad máxima si el árbol ya separó todo antes.",
  trainingAccuracyDescription: "Sobre los mismos puntos usados para construir el árbol: no mide generalización.",
  treeStructureHeading: "Estructura del árbol",
  treeStructureBody: "Los nodos resaltados en acento son el camino que sigue el punto de consulta, de raíz a hoja.",
  compareHeading: "Comparación: árbol limitado vs. árbol profundo",
  compareBody: (
    <>
      Mismo dataset, misma <code>minSamplesSplit</code> mínima; solo cambia <code>maxDepth</code>.
      Una precisión de entrenamiento más alta en el árbol profundo no implica que generalice
      mejor.
    </>
  ),
  limitedTreeTitle: (depth) => `Árbol limitado (profundidad ${depth})`,
  deepTreeTitle: (depth) => `Árbol profundo (profundidad ${depth})`,
  trainingAccuracyLabel: (percent) => `Precisión de entrenamiento: ${percent}`,
  ensembleHeading: "Ensamble (bagging): varianza de un árbol vs. voto mayoritario",
  ensembleBody: (nTrees) => (
    <>
      Los dos primeros paneles son árboles individuales, cada uno entrenado sobre su propia{" "}
      <strong>muestra bootstrap</strong> (misma cantidad de puntos que el dataset, elegidos al
      azar con reemplazo) del mismo dataset y con la misma{" "}
      <code>maxDepth</code>/<code>minSamplesSplit</code> actuales — no cambia nada más que qué
      puntos vio cada árbol. El tercer panel promedia el voto de {nTrees} árboles así. Compara
      cuánto cambia la frontera entre los dos árboles individuales contra cuánto cambia el
      ensamble si mueves la <em>seed de bootstrap</em>.
    </>
  ),
  individualTreeTitle: (seed) => `Árbol individual (bootstrap, seed ${seed})`,
  ensembleTreeTitle: (nTrees) => `Ensamble (${nTrees} árboles)`,
  fullDatasetAccuracyLabel: (percent) => `Precisión sobre el dataset completo (no solo su muestra bootstrap): ${percent}`,
  ensembleTrainingAccuracyLabel: (percent) => `Precisión de entrenamiento del ensamble: ${percent}`,

  datasetGenerationTitle: "Generación del dataset",
  datasetGenerationBody: "Cambiar estos controles genera un dataset sintético nuevo y reconstruye el árbol.",
  seedLabel: "Seed",
  seedDescription: "Semilla del generador determinista.",
  datasetLabel: "Dataset",
  datasetOptions: {
    blobs: "Blobs (3 clases)",
    circles: "Círculos concéntricos (2 clases)",
  },
  pointsPerGroupLabel: "Puntos por grupo",
  spreadLabel: "Dispersión",
  spreadDescription: "Desviación estándar del ruido gaussiano de cada grupo.",
  newSeedButton: "Nueva seed",
  treeHyperparametersHeading: "Hiperparámetros del árbol",
  maxDepthLabel: "Profundidad máxima",
  maxDepthDescription: "Cuántos niveles de divisiones puede tener el árbol como máximo.",
  minSamplesSplitLabel: "Mínimo de muestras para dividir",
  minSamplesSplitDescription: "Un nodo con menos puntos que este mínimo se vuelve hoja aunque sea impuro.",
  compareCheckboxLabel: "Comparar árbol limitado vs. árbol profundo",
  baggingHeading: "Ensamble (bagging)",
  baggingBody: "Construye varios árboles sobre muestras bootstrap del mismo dataset y combina sus predicciones por voto mayoritario.",
  showEnsembleCheckboxLabel: "Mostrar ensamble",
  nTreesLabel: "Número de árboles",
  nTreesDescription: "Cuántos árboles bootstrap se combinan por voto mayoritario.",
  bootstrapSeedLabel: "Seed de bootstrap",
  bootstrapSeedDescription: "Semilla que controla el remuestreo con reemplazo de cada árbol del ensamble.",
  queryPointHeading: "Punto de consulta",
  xLabel: "x",
  yLabel: "y",
  resetQueryButton: "Restablecer punto de consulta",
  educationalCasesHeading: "Casos educativos",

  chartTitleDefault: "Puntos de entrenamiento y regiones del árbol",
  chartSummaryEmpty: "Sin puntos de entrenamiento todavía.",
  chartSummary: (trainingCount, classCount, regionCount, queryX, queryY, predictedLabel) =>
    `${trainingCount} puntos de entrenamiento en ${classCount} clases, divididos en ${regionCount} regiones. El punto de consulta (${queryX}, ${queryY}) cae en la región de clase ${predictedLabel}.`,
  classLabel: (label) => `Clase ${label}`,
  queryPointLabel: "Punto de consulta",
  chartCaption:
    "Cada rectángulo es una hoja real del árbol, no una aproximación muestreada: sus bordes son exactamente las divisiones que CART eligió. La región que contiene al punto de consulta se resalta con un borde de acento.",

  ensembleChartSummaryEmpty: "Sin puntos de entrenamiento todavía.",
  ensembleChartSummary: (nTrees, queryX, queryY, predictedLabel) =>
    `Voto mayoritario de ${nTrees} árboles, cada uno entrenado sobre una muestra bootstrap distinta. El punto de consulta (${queryX}, ${queryY}) se clasifica como clase ${predictedLabel}.`,

  diagramLeafTitle: (label) => `Hoja · predicción: clase ${label}`,
  diagramGiniN: (gini, n) => `Gini ${gini} · n = ${n}`,
  diagramClassCount: (label, count, percent) => `Clase ${label}: ${count} (${percent})`,
  diagramGiniNGain: (gini, n, gain) => `Gini ${gini} · n = ${n} · ganancia ${gain}`,
  diagramIfLeq: (feature, threshold) => `Si ${feature} ≤ ${threshold}`,
  diagramIfGt: (feature, threshold) => `Si ${feature} > ${threshold}`,
};

const en: DecisionTreeContent = {
  algorithmSummary: {
    what: "Classifies by asking a series of simple yes/no questions about the data (is this variable greater than X?), like an automatically learned flowchart.",
    useCase:
      "When the model needs to be interpretable — able to explain its decision as a sequence of readable rules — and the data has class boundaries that aren't straight lines.",
  },
  intro: (
    <>
      Splits the feature space into rectangles using questions like{" "}
      <code>is x ≤ threshold?</code>. <strong>Synthetic</strong> dataset.
    </>
  ),
  section1Title: "How the tree grows",
  giniImpurity: {
    term: "Gini impurity",
    formula: "1 − Σ pᵢ²",
    body: "How mixed a node's classes are. 0 is pure; close to 1 is a total balance.",
  },
  giniTooltipLabel: "Why Gini and not entropy",
  giniTooltipText:
    "Gini and entropy almost always pick the same split in practice; Gini avoids the logarithm and is cheaper to compute, so this educational implementation uses only Gini.",
  gain: {
    term: "Gain",
    body: "The parent's impurity minus the weighted average of the children. The threshold with the highest gain is chosen, trying every feature.",
  },
  recursionAndLeaves: {
    term: "Recursion and leaves",
    body: "Each child repeats the process. A node becomes a leaf when it's pure, reaches the maximum depth, or runs out of enough points.",
  },
  ensembleBagging: {
    term: "Ensemble (bagging)",
    body: "The optional section combines several trees over bootstrap samples, voting the majority class among all of them.",
  },
  outOfScopeNote: {
    label: "Out of scope for this demo",
    body: (
      <>
        Post-construction pruning — trimming subtrees that don’t improve validation — isn’t
        implemented; size is only controlled via <code>maxDepth</code>.
      </>
    ),
  },
  section2Title: "What each metric shows",
  predictionDepthUsed: {
    term: "Prediction / depth used",
    body: "The class of the leaf the query falls into, and the actual depth built (can be less than the maximum).",
  },
  leaves: {
    term: "Leaves",
    body: "The number of rectangular regions the space ended up split into.",
  },
  leavesTooltipLabel: "Exact regions, not a sampled grid",
  leavesTooltipText:
    "Unlike KNN's boundary (painted over a bounded grid), a tree's regions are exact rectangles, computed by walking the tree.",
  notGeneralizationNote: {
    label: "Not generalization",
    body: "Training accuracy only measures the points used to build the tree — a deep tree can memorize them and reach 100% without saying anything about new data (see fundamentals).",
  },
  section3Title: "Strengths and limits",
  interpretable: {
    term: "Interpretable",
    body: "Every prediction is explained as a short sequence of questions, with no need to scale features.",
  },
  overfitting: {
    term: "Overfitting",
    body: "Without limits, it can isolate every point in its own leaf — see the “Excessive depth” case.",
  },
  unstable: {
    term: "Unstable",
    body: "A small change in the data can change the entire structure — see “Instability from a small change.”",
  },
  rightAngleBoundaries: {
    term: "Right-angle boundaries",
    body: "Separating diagonal or circular boundaries requires many splits — see “Concentric circles.”",
  },
  wikipediaLink: "Decision tree learning — Wikipedia",
  scikitLearnLink: "scikit-learn — Decision Trees user guide",

  educationalCases: {
    insufficientDepth: {
      label: "Insufficient depth (underfitting)",
      description:
        "With a single level the tree can't separate the three classes: at least two end up mixed in the same leaf.",
    },
    reasonableDepth: {
      label: "Reasonable depth",
      description: "Same dataset with a moderate depth: it separates the classes without fragmenting into tiny regions.",
    },
    excessiveDepth: {
      label: "Excessive depth (overfitting)",
      description:
        "Same dataset with the maximum depth: training accuracy goes up, but the tree memorizes individual points instead of learning real structure.",
    },
    concentricCircles: {
      label: "Concentric circles",
      description:
        "A tree only cuts with horizontal and vertical lines: approximating a circular boundary needs many small steps, unlike KNN's local boundary.",
    },
    smallChangeInstability: {
      label: "Instability from a small change",
      description:
        "At this depth, try the “New seed” button: the same problem produces a completely different tree structure. That's the high variance of deep trees.",
    },
    baggingReducesVariance: {
      label: "Bagging reduces variance",
      description:
        "Same unstable dataset as the previous case, but with the ensemble on: compare the two individual bootstrap trees (very different from each other) against the ensemble's boundary, much more stable.",
    },
  },

  datasetRegeneratedAnnouncement: "Dataset regenerated.",
  queryResetAnnouncement: "Query point reset.",
  educationalCaseAppliedAnnouncement: (label) => `Example configuration applied: ${label}.`,

  classificationResultTitle: "Classification result",
  metricLabels: {
    prediction: "Prediction",
    depthUsed: "Depth used",
    leaves: "Leaves",
    trainingAccuracy: "Training accuracy",
  },
  predictionValue: (label) => `Class ${label}`,
  depthUsedDescription: "Can be less than the maximum depth if the tree already separated everything earlier.",
  trainingAccuracyDescription: "Over the same points used to build the tree: it doesn't measure generalization.",
  treeStructureHeading: "Tree structure",
  treeStructureBody: "The nodes highlighted in accent are the path the query point follows, from root to leaf.",
  compareHeading: "Comparison: limited tree vs. deep tree",
  compareBody: (
    <>
      Same dataset, same minimum <code>minSamplesSplit</code>; only <code>maxDepth</code> changes.
      Higher training accuracy in the deep tree doesn’t mean it generalizes better.
    </>
  ),
  limitedTreeTitle: (depth) => `Limited tree (depth ${depth})`,
  deepTreeTitle: (depth) => `Deep tree (depth ${depth})`,
  trainingAccuracyLabel: (percent) => `Training accuracy: ${percent}`,
  ensembleHeading: "Ensemble (bagging): variance of one tree vs. majority vote",
  ensembleBody: (nTrees) => (
    <>
      The first two panels are individual trees, each trained on its own{" "}
      <strong>bootstrap sample</strong> (same number of points as the dataset, chosen at random
      with replacement) from the same dataset and with the same current{" "}
      <code>maxDepth</code>/<code>minSamplesSplit</code> — nothing else changes except which
      points each tree saw. The third panel averages the vote of {nTrees} such trees. Compare how
      much the boundary changes between the two individual trees against how much the ensemble
      changes if you move the <em>bootstrap seed</em>.
    </>
  ),
  individualTreeTitle: (seed) => `Individual tree (bootstrap, seed ${seed})`,
  ensembleTreeTitle: (nTrees) => `Ensemble (${nTrees} trees)`,
  fullDatasetAccuracyLabel: (percent) => `Accuracy over the full dataset (not just its bootstrap sample): ${percent}`,
  ensembleTrainingAccuracyLabel: (percent) => `Ensemble training accuracy: ${percent}`,

  datasetGenerationTitle: "Dataset generation",
  datasetGenerationBody: "Changing these controls generates a new synthetic dataset and rebuilds the tree.",
  seedLabel: "Seed",
  seedDescription: "Seed for the deterministic generator.",
  datasetLabel: "Dataset",
  datasetOptions: {
    blobs: "Blobs (3 classes)",
    circles: "Concentric circles (2 classes)",
  },
  pointsPerGroupLabel: "Points per group",
  spreadLabel: "Spread",
  spreadDescription: "Standard deviation of each group's Gaussian noise.",
  newSeedButton: "New seed",
  treeHyperparametersHeading: "Tree hyperparameters",
  maxDepthLabel: "Max depth",
  maxDepthDescription: "The maximum number of split levels the tree can have.",
  minSamplesSplitLabel: "Minimum samples to split",
  minSamplesSplitDescription: "A node with fewer points than this minimum becomes a leaf even if it's impure.",
  compareCheckboxLabel: "Compare limited tree vs. deep tree",
  baggingHeading: "Ensemble (bagging)",
  baggingBody: "Builds several trees over bootstrap samples of the same dataset and combines their predictions by majority vote.",
  showEnsembleCheckboxLabel: "Show ensemble",
  nTreesLabel: "Number of trees",
  nTreesDescription: "How many bootstrap trees are combined by majority vote.",
  bootstrapSeedLabel: "Bootstrap seed",
  bootstrapSeedDescription: "Seed controlling the resampling with replacement for each tree in the ensemble.",
  queryPointHeading: "Query point",
  xLabel: "x",
  yLabel: "y",
  resetQueryButton: "Reset query point",
  educationalCasesHeading: "Educational cases",

  chartTitleDefault: "Training points and tree regions",
  chartSummaryEmpty: "No training points yet.",
  chartSummary: (trainingCount, classCount, regionCount, queryX, queryY, predictedLabel) =>
    `${trainingCount} training points across ${classCount} classes, split into ${regionCount} regions. The query point (${queryX}, ${queryY}) falls in the class ${predictedLabel} region.`,
  classLabel: (label) => `Class ${label}`,
  queryPointLabel: "Query point",
  chartCaption:
    "Each rectangle is a real leaf of the tree, not a sampled approximation: its edges are exactly the splits CART chose. The region containing the query point is highlighted with an accent border.",

  ensembleChartSummaryEmpty: "No training points yet.",
  ensembleChartSummary: (nTrees, queryX, queryY, predictedLabel) =>
    `Majority vote of ${nTrees} trees, each trained on a different bootstrap sample. The query point (${queryX}, ${queryY}) is classified as class ${predictedLabel}.`,

  diagramLeafTitle: (label) => `Leaf · prediction: class ${label}`,
  diagramGiniN: (gini, n) => `Gini ${gini} · n = ${n}`,
  diagramClassCount: (label, count, percent) => `Class ${label}: ${count} (${percent})`,
  diagramGiniNGain: (gini, n, gain) => `Gini ${gini} · n = ${n} · gain ${gain}`,
  diagramIfLeq: (feature, threshold) => `If ${feature} ≤ ${threshold}`,
  diagramIfGt: (feature, threshold) => `If ${feature} > ${threshold}`,
};

const content: Record<Locale, DecisionTreeContent> = { es, en };

export function getDecisionTreeContent(locale: Locale): DecisionTreeContent {
  return content[locale];
}
