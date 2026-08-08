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

interface KMeansContent {
  algorithmSummary: { what: string; useCase: string };
  intro: ReactNode;
  section1Title: string;
  assignment: TermCard;
  assignmentTooltipLabel: string;
  assignmentTooltipText: string;
  update: TermCard;
  inertia: TermCard;
  inertiaTooltipLabel: string;
  inertiaTooltipText: string;
  choosingK: TermCard;
  section2Title: string;
  phaseIteration: TermCard;
  centroids: TermCard;
  section3Title: string;
  simpleAndFast: TermCard;
  onlyConvexRegions: TermCard;
  sensitiveToOutliers: TermCard;
  sensitiveToInit: TermCard;
  wikipediaLink: string;
  scikitLearnLink: string;

  educationalCases: {
    goodFit: EducationalCaseContent;
    poorFit: EducationalCaseContent;
    outlierSensitivity: EducationalCaseContent;
    initSensitivity: EducationalCaseContent;
    nInitFixesInit: EducationalCaseContent;
  };

  configUpdatedAnnouncement: string;
  runResetAnnouncement: string;
  educationalCaseAppliedAnnouncement: (label: string) => string;
  convergedAnnouncement: (iteration: number) => string;
  limitReachedAnnouncement: string;
  pausedAnnouncement: string;
  reducedMotionBlockedAnnouncement: string;
  startedAnnouncement: string;

  phaseLabels: {
    recoverableError: string;
    ready: string;
    converged: string;
    limitReached: string;
    updating: string;
    assigning: string;
    paused: string;
  };
  phaseDetails: {
    errorDetail: string;
    convergedDetail: (threshold: number, iteration: number) => string;
    limitDetail: (max: number) => string;
    updatingDetail: string;
    assigningDetail: string;
    pausedDetail: (iteration: number) => string;
    readyToStartDetail: string;
  };
  disabledReasons: {
    error: string;
    finished: (statusLower: string) => string;
    playing: string;
    reducedMotion: string;
    available: string;
  };

  trainingHeading: string;
  errorMessage: (k: number, datasetSize: number) => string;
  emptyClusterMessage: (indices: string) => string;
  runStateTitle: string;
  metricLabels: { phase: string; iteration: string; currentInertia: string; nInit: string };
  startingFromLabel: (value: string) => string;
  nInitValueLabel: (count: number) => string;
  nInitDescription: (inertias: string, winningSeed: number) => string;
  datasetGenerationTitle: string;
  datasetGenerationBody: string;
  seedLabel: string;
  seedDescription: string;
  datasetLabel: string;
  datasetOptions: { blobs: string; circles: string; outliers: string };
  pointsPerGroupLabel: string;
  spreadLabel: string;
  spreadDescription: string;
  newSeedButton: string;
  kMeansHeading: string;
  kLabel: string;
  kDescription: string;
  initLegend: string;
  initRandom: string;
  initKmeansPlusPlus: string;
  nInitLabel: string;
  nInitDescriptionSlider: string;
  educationalCasesHeading: string;
  inertiaHeading: string;
  noActiveRunMessage: string;
  runHeading: string;
  statusPrefix: string;
  actionsHelpSuffix: string;
  playButton: string;
  pauseButton: string;
  stepHalfButton: string;
  stepIterationButton: string;
  runToCompletionButton: string;
  resetButton: string;
  chooseKHeading: string;

  chartTitleDefault: string;
  chartSummaryAssigned: (count: number, k: number) => string;
  chartSummaryUnassigned: (count: number, k: number) => string;
  unassignedPointLabel: string;
  clusterLegendLabel: (index: number) => string;
  chartCaption: string;

  inertiaChartTitle: string;
  inertiaChartXLabel: string;
  inertiaChartYLabel: string;
  inertiaChartSummaryEmpty: string;
  inertiaChartSummary: (count: number, assignmentWord: string, last: string, startingFrom: string | null) => string;
  assignmentSingular: string;
  assignmentPlural: string;

  elbowChartTitle: string;
  elbowChartXLabel: string;
  elbowChartYLabel: string;
  elbowChartSummaryEmpty: string;
  elbowChartSummary: (points: string, elbowK: number | null) => string;
}

const es: KMeansContent = {
  algorithmSummary: {
    what: "Reparte un conjunto de puntos en k grupos, buscando que los puntos de cada grupo queden lo más cerca posible entre sí.",
    useCase:
      "Descubrir estructura o segmentos en datos sin etiquetas (clientes, documentos, imágenes) cuando no se sabe de antemano a qué grupo pertenece cada elemento.",
  },
  intro: (
    <>
      Agrupa puntos en <code>k</code> clusters alternando asignación y actualización de
      centroides. Dataset <strong>sintético</strong>; el algoritmo solo ve coordenadas, nunca las
      etiquetas originales.
    </>
  ),
  section1Title: "Asignación, actualización e inercia",
  assignment: {
    term: "Asignación",
    body: "Cada punto se une al centroide más cercano por distancia euclídea.",
  },
  assignmentTooltipLabel: "Por qué puede quedar un cluster vacío",
  assignmentTooltipText:
    "Si ningún punto queda más cerca de un centroide que de los demás, ese cluster se queda sin puntos y la media no está definida. Esta demo resuelve ese caso explícitamente: reubica el centroide vacío en el punto peor representado por su propio centroide, en vez de dividir por cero.",
  update: {
    term: "Actualización",
    body: (
      <>
        Cada centroide se mueve al promedio de los puntos que le tocaron. Esto es Lloyd&apos;s
        algorithm.
      </>
    ),
  },
  inertia: {
    term: "Inercia",
    formula: "Σ ‖punto − su centroide‖²",
    body: "Mide qué tan compactos son los clusters. Nunca sube de una asignación a la siguiente.",
  },
  inertiaTooltipLabel: "Convergencia no es óptimo global",
  inertiaTooltipText:
    "Que ningún centroide se siga moviendo solo significa que el algoritmo llegó a un mínimo local para esta inicialización concreta. Otra inicialización puede converger a una partición distinta — nunca hay garantía de encontrar la mejor partición posible.",
  choosingK: {
    term: "Elegir k",
    body: (
      <>
        Es una decisión externa: el «Método del codo» barre <code>k</code> comparando inercia.
      </>
    ),
  },
  section2Title: "Qué muestra el gráfico",
  phaseIteration: {
    term: "Fase / iteración",
    body: "En qué punto de la alternancia asignación-actualización está la ejecución, y cuántas ya ocurrieron.",
  },
  centroids: {
    term: "Centroides",
    body: (
      <>
        Marcados más grandes, con anillo y número (<code>C0</code>, <code>C1</code>...). La línea
        discontinua muestra su último desplazamiento.
      </>
    ),
  },
  section3Title: "Ventajas y límites",
  simpleAndFast: {
    term: "Simple y rápido",
    formula: "O(k · n) por iteración",
    body: "Cada punto pertenece a un solo cluster. Funciona bien con grupos esféricos de tamaño similar.",
  },
  onlyConvexRegions: {
    term: "Solo regiones convexas",
    body: "No separa estructuras como anillos concéntricos — ver caso «Mala correspondencia».",
  },
  sensitiveToOutliers: {
    term: "Sensible a outliers",
    body: "La media se ve arrastrada por valores extremos — ver caso «Sensibilidad a outliers».",
  },
  sensitiveToInit: {
    term: "Sensible a la inicialización",
    body: (
      <>
        El mismo dataset puede converger distinto según la seed. <code>k-means++</code> reduce el
        riesgo, sin eliminarlo.
      </>
    ),
  },
  wikipediaLink: "K-means clustering — Wikipedia",
  scikitLearnLink: "scikit-learn — K-Means user guide",

  educationalCases: {
    goodFit: {
      label: "Buen ajuste (blobs esféricos)",
      description: "Tres grupos gaussianos bien separados: k=3 con k-means++ converge a los tres centros reales.",
    },
    poorFit: {
      label: "Mala correspondencia (círculos concéntricos)",
      description:
        "Dos anillos concéntricos: K-Means solo sabe formar regiones convexas, así que k=2 corta ambos anillos por la mitad en vez de separar el interior del exterior.",
    },
    outlierSensitivity: {
      label: "Sensibilidad a outliers",
      description:
        "Unos pocos puntos lejanos bastan para desplazar un centroide entero hacia ellos, deformando los otros dos clusters aunque la mayoría de los puntos no cambió.",
    },
    initSensitivity: {
      label: "Sensibilidad a inicialización (aleatoria)",
      description:
        "Con inicialización puramente aleatoria, prueba el botón «Nueva seed»: el mismo dataset puede converger a una partición claramente peor según qué puntos salieron sorteados como centroides iniciales.",
    },
    nInitFixesInit: {
      label: "n_init corrige una mala inicialización",
      description:
        "Mismo dataset y seed que el caso anterior, pero con n_init=8: en vez de una sola corrida al azar, se comparan 8 inicializaciones distintas y se conserva la de menor inercia final — mira el panel «n_init» para ver cuánto varió la inercia entre candidatos.",
    },
  },

  configUpdatedAnnouncement: "Configuración actualizada. Ejecución reiniciada.",
  runResetAnnouncement: "Ejecución reiniciada con la misma configuración.",
  educationalCaseAppliedAnnouncement: (label) => `Configuración de ejemplo aplicada: ${label}.`,
  convergedAnnouncement: (iteration) => `Convergencia alcanzada en la iteración ${iteration}.`,
  limitReachedAnnouncement: "Límite de iteraciones alcanzado sin convergencia.",
  pausedAnnouncement: "Reproducción en pausa.",
  reducedMotionBlockedAnnouncement:
    "La reproducción automática está desactivada por tu preferencia de movimiento reducido. Usa «Avanzar medio paso» o «Ejecutar hasta terminar».",
  startedAnnouncement: "Reproducción iniciada.",

  phaseLabels: {
    recoverableError: "Error recuperable",
    ready: "Listo",
    converged: "Convergente",
    limitReached: "Límite alcanzado",
    updating: "Actualizando",
    assigning: "Asignando",
    paused: "Pausado",
  },
  phaseDetails: {
    errorDetail: "Ajusta k o el dataset para poder ejecutar.",
    convergedDetail: (threshold, iteration) => `Ningún centroide se movió más de ${threshold} en la iteración ${iteration}.`,
    limitDetail: (max) => `Se alcanzaron ${max} iteraciones sin convergencia.`,
    updatingDetail: "A continuación: mover cada centroide a la media de su cluster.",
    assigningDetail: "A continuación: asignar cada punto a su centroide más cercano.",
    pausedDetail: (iteration) => `Detenido tras ${iteration} iteraciones completas.`,
    readyToStartDetail: "Centroides iniciales calculados. Avanza para empezar a asignar puntos.",
  },
  disabledReasons: {
    error: "Reduce k o aumenta la cantidad de puntos por grupo para poder ejecutar.",
    finished: (statusLower) => `La ejecución terminó con estado: ${statusLower}. Reinicia para continuar.`,
    playing: "Pausa la reproducción automática para usar acciones manuales.",
    reducedMotion: "La reproducción automática está desactivada por la preferencia de movimiento reducido.",
    available: "Los controles de ejecución están disponibles.",
  },

  trainingHeading: "Entrenamiento",
  errorMessage: (k, datasetSize) =>
    `k=${k} supera la cantidad de puntos del dataset (${datasetSize}): no es posible formar esa cantidad de clusters. Reduce k o aumenta «Puntos por grupo» para continuar.`,
  emptyClusterMessage: (indices) =>
    `Cluster${indices.includes(",") ? "s" : ""} vacío${indices.includes(",") ? "s" : ""} en esta actualización: ${indices}. Se reasignaron al punto peor representado por su propio centroide.`,
  runStateTitle: "Estado de la ejecución",
  metricLabels: {
    phase: "Fase",
    iteration: "Iteración",
    currentInertia: "Inercia actual",
    nInit: "n_init",
  },
  startingFromLabel: (value) => `Partiendo de ${value}.`,
  nInitValueLabel: (count) => `${count} inicializaciones`,
  nInitDescription: (inertias, winningSeed) =>
    `Inercia final por candidato: ${inertias}. Se usó la de menor inercia (seed=${winningSeed}).`,
  datasetGenerationTitle: "Generación del dataset",
  datasetGenerationBody: "Cambiar estos controles genera un dataset sintético nuevo y reinicia la ejecución.",
  seedLabel: "Seed",
  seedDescription: "Semilla del generador determinista.",
  datasetLabel: "Dataset",
  datasetOptions: {
    blobs: "Blobs (3 grupos)",
    circles: "Círculos concéntricos (2 anillos)",
    outliers: "Blobs con outliers",
  },
  pointsPerGroupLabel: "Puntos por grupo",
  spreadLabel: "Dispersión",
  spreadDescription: "Desviación estándar del ruido gaussiano de cada grupo.",
  newSeedButton: "Nueva seed",
  kMeansHeading: "K-Means",
  kLabel: "k",
  kDescription: "Cantidad de clusters. Limitado a las combinaciones de color y forma de la paleta.",
  initLegend: "Inicialización de centroides",
  initRandom: "Aleatoria",
  initKmeansPlusPlus: "k-means++",
  nInitLabel: "n_init",
  nInitDescriptionSlider:
    "Cuántas inicializaciones distintas probar, quedándose con la de menor inercia final. n_init=1 es el comportamiento original: una sola corrida, sin comparar.",
  educationalCasesHeading: "Casos educativos",
  inertiaHeading: "Inercia",
  noActiveRunMessage: "Sin ejecución activa: corrige k o el dataset para ver la inercia.",
  runHeading: "Ejecución",
  statusPrefix: "Estado:",
  actionsHelpSuffix: "Atajo: barra espaciadora inicia o pausa (si el foco no está en un campo o control de texto).",
  playButton: "Iniciar",
  pauseButton: "Pausar",
  stepHalfButton: "Avanzar medio paso",
  stepIterationButton: "Avanzar 1 iteración",
  runToCompletionButton: "Ejecutar hasta terminar",
  resetButton: "Reiniciar",
  chooseKHeading: "Elección de k",

  chartTitleDefault: "Puntos, asignación de cluster y centroides",
  chartSummaryAssigned: (count, k) => `${count} puntos repartidos en ${k} clusters. Centroides marcados con anillo y número.`,
  chartSummaryUnassigned: (count, k) =>
    `${count} puntos sin asignar todavía. Los ${k} centroides iniciales se muestran antes de la primera asignación.`,
  unassignedPointLabel: "Punto sin asignar",
  clusterLegendLabel: (index) => `Cluster ${index} (centroide C${index})`,
  chartCaption:
    "Cada punto toma el color y la forma del cluster de su centroide más cercano (distancia euclídea). La línea discontinua de acento muestra cuánto se movió cada centroide en la última actualización.",

  inertiaChartTitle: "Evolución de la inercia por asignación",
  inertiaChartXLabel: "Asignación",
  inertiaChartYLabel: "Inercia",
  inertiaChartSummaryEmpty: "Todavía no hay asignaciones registradas.",
  inertiaChartSummary: (count, assignmentWord, last, startingFrom) =>
    `Inercia tras ${count} ${assignmentWord}: ${last}` + (startingFrom !== null ? `, partiendo de ${startingFrom}.` : "."),
  assignmentSingular: "asignación",
  assignmentPlural: "asignaciones",

  elbowChartTitle: "Método del codo: inercia final vs. k",
  elbowChartXLabel: "k",
  elbowChartYLabel: "Inercia final",
  elbowChartSummaryEmpty: "No hay suficientes valores de k para calcular el método del codo.",
  elbowChartSummary: (points, elbowK) =>
    `Inercia final por k: ${points}.` +
    (elbowK !== null ? ` La mayor caída de inercia ocurre justo antes de k=${elbowK}, lo que lo hace un candidato razonable.` : ""),
};

const en: KMeansContent = {
  algorithmSummary: {
    what: "Splits a set of points into k groups, trying to keep the points within each group as close together as possible.",
    useCase:
      "Discovering structure or segments in unlabeled data (customers, documents, images) when you don't know in advance which group each item belongs to.",
  },
  intro: (
    <>
      Groups points into <code>k</code> clusters by alternating assignment and centroid updates.{" "}
      <strong>Synthetic</strong> dataset; the algorithm only ever sees coordinates, never the
      original labels.
    </>
  ),
  section1Title: "Assignment, update, and inertia",
  assignment: {
    term: "Assignment",
    body: "Each point joins the nearest centroid by Euclidean distance.",
  },
  assignmentTooltipLabel: "Why a cluster can end up empty",
  assignmentTooltipText:
    "If no point ends up closer to a centroid than to the others, that cluster is left with no points and the mean is undefined. This demo handles that case explicitly: it relocates the empty centroid to the point worst represented by its own centroid, instead of dividing by zero.",
  update: {
    term: "Update",
    body: (
      <>
        Each centroid moves to the average of the points assigned to it. This is Lloyd&apos;s
        algorithm.
      </>
    ),
  },
  inertia: {
    term: "Inertia",
    formula: "Σ ‖point − its centroid‖²",
    body: "Measures how compact the clusters are. It never goes up from one assignment to the next.",
  },
  inertiaTooltipLabel: "Convergence isn't the global optimum",
  inertiaTooltipText:
    "No centroid still moving only means the algorithm reached a local minimum for this particular initialization. A different initialization may converge to a different partition — there's never a guarantee of finding the best possible partition.",
  choosingK: {
    term: "Choosing k",
    body: (
      <>
        It’s an external decision: the “Elbow method” sweeps <code>k</code> comparing inertia.
      </>
    ),
  },
  section2Title: "What the chart shows",
  phaseIteration: {
    term: "Phase / iteration",
    body: "Where in the assignment-update alternation the run currently is, and how many have happened so far.",
  },
  centroids: {
    term: "Centroids",
    body: (
      <>
        Marked larger, with a ring and a number (<code>C0</code>, <code>C1</code>...). The dashed
        line shows their most recent movement.
      </>
    ),
  },
  section3Title: "Strengths and limits",
  simpleAndFast: {
    term: "Simple and fast",
    formula: "O(k · n) per iteration",
    body: "Every point belongs to exactly one cluster. Works well with roughly spherical groups of similar size.",
  },
  onlyConvexRegions: {
    term: "Only convex regions",
    body: "Doesn't separate structures like concentric rings — see the “Poor fit” case.",
  },
  sensitiveToOutliers: {
    term: "Sensitive to outliers",
    body: "The mean gets pulled by extreme values — see the “Outlier sensitivity” case.",
  },
  sensitiveToInit: {
    term: "Sensitive to initialization",
    body: (
      <>
        The same dataset can converge differently depending on the seed. <code>k-means++</code>{" "}
        reduces the risk, without eliminating it.
      </>
    ),
  },
  wikipediaLink: "K-means clustering — Wikipedia",
  scikitLearnLink: "scikit-learn — K-Means user guide",

  educationalCases: {
    goodFit: {
      label: "Good fit (spherical blobs)",
      description: "Three well-separated Gaussian groups: k=3 with k-means++ converges to the three real centers.",
    },
    poorFit: {
      label: "Poor fit (concentric circles)",
      description:
        "Two concentric rings: K-Means can only form convex regions, so k=2 cuts both rings in half instead of separating the inner ring from the outer one.",
    },
    outlierSensitivity: {
      label: "Outlier sensitivity",
      description:
        "A handful of distant points is enough to pull an entire centroid toward them, distorting the other two clusters even though most points didn't change.",
    },
    initSensitivity: {
      label: "Initialization sensitivity (random)",
      description:
        "With purely random initialization, try the “New seed” button: the same dataset can converge to a clearly worse partition depending on which points were drawn as initial centroids.",
    },
    nInitFixesInit: {
      label: "n_init fixes a bad initialization",
      description:
        "Same dataset and seed as the previous case, but with n_init=8: instead of a single random run, 8 different initializations are compared and the one with the lowest final inertia is kept — check the “n_init” panel to see how much inertia varied across candidates.",
    },
  },

  configUpdatedAnnouncement: "Configuration updated. Run reset.",
  runResetAnnouncement: "Run reset with the same configuration.",
  educationalCaseAppliedAnnouncement: (label) => `Example configuration applied: ${label}.`,
  convergedAnnouncement: (iteration) => `Convergence reached at iteration ${iteration}.`,
  limitReachedAnnouncement: "Iteration limit reached without convergence.",
  pausedAnnouncement: "Playback paused.",
  reducedMotionBlockedAnnouncement:
    "Autoplay is disabled due to your reduced-motion preference. Use “Step half” or “Run to completion.”",
  startedAnnouncement: "Playback started.",

  phaseLabels: {
    recoverableError: "Recoverable error",
    ready: "Ready",
    converged: "Converged",
    limitReached: "Limit reached",
    updating: "Updating",
    assigning: "Assigning",
    paused: "Paused",
  },
  phaseDetails: {
    errorDetail: "Adjust k or the dataset to be able to run.",
    convergedDetail: (threshold, iteration) => `No centroid moved more than ${threshold} at iteration ${iteration}.`,
    limitDetail: (max) => `Reached ${max} iterations without converging.`,
    updatingDetail: "Next: move each centroid to the mean of its cluster.",
    assigningDetail: "Next: assign each point to its nearest centroid.",
    pausedDetail: (iteration) => `Stopped after ${iteration} complete iterations.`,
    readyToStartDetail: "Initial centroids computed. Step forward to start assigning points.",
  },
  disabledReasons: {
    error: "Reduce k or increase the points per group to be able to run.",
    finished: (statusLower) => `The run finished with status: ${statusLower}. Reset it to continue.`,
    playing: "Pause autoplay to use manual actions.",
    reducedMotion: "Autoplay is disabled due to the reduced-motion preference.",
    available: "Run controls are available.",
  },

  trainingHeading: "Training",
  errorMessage: (k, datasetSize) =>
    `k=${k} exceeds the dataset's point count (${datasetSize}): that many clusters can't be formed. Reduce k or increase “Points per group” to continue.`,
  emptyClusterMessage: (indices) =>
    `Empty cluster${indices.includes(",") ? "s" : ""} in this update: ${indices}. They were reassigned to the point worst represented by their own centroid.`,
  runStateTitle: "Run state",
  metricLabels: {
    phase: "Phase",
    iteration: "Iteration",
    currentInertia: "Current inertia",
    nInit: "n_init",
  },
  startingFromLabel: (value) => `Starting from ${value}.`,
  nInitValueLabel: (count) => `${count} initializations`,
  nInitDescription: (inertias, winningSeed) =>
    `Final inertia per candidate: ${inertias}. The one with the lowest inertia was used (seed=${winningSeed}).`,
  datasetGenerationTitle: "Dataset generation",
  datasetGenerationBody: "Changing these controls generates a new synthetic dataset and resets the run.",
  seedLabel: "Seed",
  seedDescription: "Seed for the deterministic generator.",
  datasetLabel: "Dataset",
  datasetOptions: {
    blobs: "Blobs (3 groups)",
    circles: "Concentric circles (2 rings)",
    outliers: "Blobs with outliers",
  },
  pointsPerGroupLabel: "Points per group",
  spreadLabel: "Spread",
  spreadDescription: "Standard deviation of each group's Gaussian noise.",
  newSeedButton: "New seed",
  kMeansHeading: "K-Means",
  kLabel: "k",
  kDescription: "Number of clusters. Limited to the palette's color/shape combinations.",
  initLegend: "Centroid initialization",
  initRandom: "Random",
  initKmeansPlusPlus: "k-means++",
  nInitLabel: "n_init",
  nInitDescriptionSlider:
    "How many different initializations to try, keeping the one with the lowest final inertia. n_init=1 is the original behavior: a single run, no comparison.",
  educationalCasesHeading: "Educational cases",
  inertiaHeading: "Inertia",
  noActiveRunMessage: "No active run: fix k or the dataset to see the inertia.",
  runHeading: "Run",
  statusPrefix: "Status:",
  actionsHelpSuffix: "Shortcut: spacebar starts or pauses (if focus isn't in a text field or control).",
  playButton: "Start",
  pauseButton: "Pause",
  stepHalfButton: "Step half",
  stepIterationButton: "Step 1 iteration",
  runToCompletionButton: "Run to completion",
  resetButton: "Reset",
  chooseKHeading: "Choosing k",

  chartTitleDefault: "Points, cluster assignment, and centroids",
  chartSummaryAssigned: (count, k) => `${count} points split across ${k} clusters. Centroids marked with a ring and number.`,
  chartSummaryUnassigned: (count, k) =>
    `${count} points not assigned yet. The ${k} initial centroids are shown before the first assignment.`,
  unassignedPointLabel: "Unassigned point",
  clusterLegendLabel: (index) => `Cluster ${index} (centroid C${index})`,
  chartCaption:
    "Each point takes the color and shape of its nearest centroid's cluster (Euclidean distance). The dashed accent line shows how much each centroid moved in the last update.",

  inertiaChartTitle: "Inertia evolution per assignment",
  inertiaChartXLabel: "Assignment",
  inertiaChartYLabel: "Inertia",
  inertiaChartSummaryEmpty: "No assignments recorded yet.",
  inertiaChartSummary: (count, assignmentWord, last, startingFrom) =>
    `Inertia after ${count} ${assignmentWord}: ${last}` + (startingFrom !== null ? `, starting from ${startingFrom}.` : "."),
  assignmentSingular: "assignment",
  assignmentPlural: "assignments",

  elbowChartTitle: "Elbow method: final inertia vs. k",
  elbowChartXLabel: "k",
  elbowChartYLabel: "Final inertia",
  elbowChartSummaryEmpty: "Not enough k values to compute the elbow method.",
  elbowChartSummary: (points, elbowK) =>
    `Final inertia per k: ${points}.` +
    (elbowK !== null ? ` The largest inertia drop happens right before k=${elbowK}, making it a reasonable candidate.` : ""),
};

const content: Record<Locale, KMeansContent> = { es, en };

export function getKMeansContent(locale: Locale): KMeansContent {
  return content[locale];
}
