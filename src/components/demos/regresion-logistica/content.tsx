import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";

interface TermCard {
  term: ReactNode;
  formula?: string;
  body: ReactNode;
}

interface LogisticRegressionContent {
  algorithmSummary: { what: string; useCase: string };
  intro: ReactNode;
  section1Title: string;
  linearCombination: TermCard;
  sigmoid: TermCard;
  trainingNote: { label: string; body: ReactNode };
  section2Title: string;
  logLoss: TermCard;
  metricsTooltipLabel: string;
  metricsTooltipText: string;
  metricsTerm: string;
  metricsBody: ReactNode;
  section3Title: string;
  linearSeparability: TermCard;
  compactModel: TermCard;
  scaleSensitive: TermCard;
  almostSeparable: TermCard;
  wikipediaLink: string;
  deepLearningBookLink: string;

  trainingHeading: string;
  lossHeading: string;
  metricsPanelTitle: string;
  metricLabels: {
    weightX: string;
    weightY: string;
    bias: string;
    logLoss: string;
    iteration: string;
    accuracy: string;
    precision: string;
    recall: string;
    f1: string;
  };
  undefinedValue: string;
  accuracyDescription: (threshold: string, crossCheck: string) => string;
  noPositivePredictions: string;
  noActualPositives: string;
  datasetGenerationTitle: string;
  datasetGenerationBody: string;
  seedLabel: string;
  seedDescription: string;
  pointsPerGroupLabel: string;
  spreadLabel: string;
  spreadDescription: string;
  scaleCheckboxLabel: string;
  regenerateButton: string;
  newSeedButton: string;
  gradientDescentHeading: string;
  learningRateLabel: string;
  learningRateHelp: string;
  statusLabels: {
    ready: string;
    diverged: string;
    converged: string;
    limit: string;
    running: string;
    paused: string;
  };
  statusDetails: {
    noPoints: string;
    diverged: string;
    converged: (iteration: number) => string;
    limit: (max: number) => string;
    running: (iteration: number, max: number) => string;
    paused: (iteration: number) => string;
    readyToStart: string;
  };
  statusPrefix: string;
  actionsHelpSuffix: string;
  disabledReasons: {
    noPoints: string;
    finished: (statusLower: string) => string;
    playing: string;
    reducedMotion: string;
    available: string;
  };
  playButton: string;
  pauseButton: string;
  stepButton: string;
  runToConvergenceButton: string;
  resetTrainingButton: string;
  announcements: {
    datasetRegenerated: string;
    scalingChanged: string;
    paused: string;
    reducedMotionBlocked: string;
    started: string;
    diverged: string;
    converged: (iteration: number) => string;
    limitReached: string;
    trainingReset: string;
  };

  chartTitle: string;
  chartSummaryEmpty: string;
  chartSummaryWithBoundary: (count: number, correct: number, threshold: string) => string;
  chartSummaryNoBoundary: (count: number) => string;
  classLabel: (label: number) => string;
  chartCaption: ReactNode;
  lossChartTitle: string;
  lossChartXLabel: string;
  lossChartYLabel: string;
  lossChartSummaryEmpty: string;
  lossChartSummary: (iterations: number, last: string, first: string, diverging: boolean) => string;
}

const es: LogisticRegressionContent = {
  algorithmSummary: {
    what: "Traza una línea que separa dos clases y calcula, para cualquier punto, la probabilidad de pertenecer a cada lado de esa línea.",
    useCase:
      "Clasificar en dos categorías (spam/no spam, aprueba/rechaza, clic/no clic) cuando además de la etiqueta interesa saber con cuánta confianza se predice.",
  },
  intro: (
    <>
      Traza una <strong>frontera lineal</strong> que separa dos clases y predice la probabilidad de
      pertenecer a cada una. Dataset <strong>sintético</strong>, con semilla determinista.
    </>
  ),
  section1Title: "De una recta a una probabilidad",
  linearCombination: {
    term: "Combinación lineal",
    formula: "z = w₁·x + w₂·y + b",
    body: (
      <>
        La misma frontera que dibuja el playground cuando <code>z = 0</code>.
      </>
    ),
  },
  sigmoid: {
    term: "Sigmoide",
    formula: "σ(z) = 1 / (1 + e⁻ᶻ)",
    body: (
      <>
        Comprime <code>z</code> a una probabilidad en (0, 1). En <code>z = 0</code>, σ(z) = 0.5.
      </>
    ),
  },
  trainingNote: {
    label: "Entrenamiento",
    body: (
      <>
        Descenso de gradiente sobre la <strong>log-loss</strong> (entropía cruzada binaria); el
        gradiente tiene la misma forma que en regresión lineal:{" "}
        <code>(predicción − real) · feature</code>. Se detiene tras 500 iteraciones o mejora {"<"}{" "}
        1e-7.
      </>
    ),
  },
  section2Title: "Cómo se mide el ajuste",
  logLoss: {
    term: "Log-loss",
    formula: "-[y·log(p) + (1-y)·log(1-p)]",
    body: "Penaliza con más fuerza una predicción confiada y equivocada. 0 es ajuste perfecto.",
  },
  metricsTooltipLabel: "Cuándo precisión o recall quedan indefinidos",
  metricsTooltipText:
    "Si el modelo no predice ningún positivo, la precisión no tiene denominador; si no hay positivos reales, el recall tampoco. Esta demo lo muestra como «indefinido», nunca como 0.",
  metricsTerm: "Accuracy, precisión, recall, F1",
  metricsBody: "Con umbral 0.5 sobre la matriz de confusión de todo el dataset visible (detalle en fundamentos).",
  section3Title: "Frente a KNN y árbol de decisión",
  linearSeparability: {
    term: "Asume separabilidad lineal",
    body: "Sube la dispersión de las manchas: cuando se solapan, la log-loss se estanca en vez de bajar — a diferencia de KNN o el árbol, que trazan fronteras curvas.",
  },
  compactModel: {
    term: "Modelo compacto",
    body: (
      <>
        Solo <strong>tres números</strong> (dos pesos, un intercepto): más barato de evaluar que
        guardar el dataset entero (KNN) o un árbol.
      </>
    ),
  },
  scaleSensitive: {
    term: "Sensible al escalado",
    body: 'Activa "Escalar features (z-score)" y compara iteraciones hasta converger con el mismo learning rate.',
  },
  almostSeparable: {
    term: "Datos casi separables",
    body: "Sin regularizar, los pesos pueden crecer sin límite. La demo detiene el entrenamiento si dejan de ser finitos y lo marca como divergencia.",
  },
  wikipediaLink: "Logistic regression — Wikipedia",
  deepLearningBookLink:
    "Goodfellow, Bengio, Courville — Deep Learning, cap. 6 (unidades sigmoides y entropía cruzada)",

  trainingHeading: "Entrenamiento",
  lossHeading: "Pérdida",
  metricsPanelTitle: "Métricas del modelo actual (descenso de gradiente)",
  metricLabels: {
    weightX: "Peso x",
    weightY: "Peso y",
    bias: "Intercepto",
    logLoss: "Log-loss",
    iteration: "Iteración",
    accuracy: "Accuracy",
    precision: "Precisión",
    recall: "Recall",
    f1: "F1",
  },
  undefinedValue: "indefinido",
  accuracyDescription: (threshold, crossCheck) =>
    `Umbral de decisión: ${threshold}. Verificación cruzada: ${crossCheck}.`,
  noPositivePredictions: "Sin predicciones positivas.",
  noActualPositives: "Sin positivos reales.",
  datasetGenerationTitle: "Generación del dataset",
  datasetGenerationBody:
    "Dos manchas gaussianas (clase 0 y clase 1). Cambiar estos controles genera un dataset nuevo y reinicia el descenso de gradiente.",
  seedLabel: "Seed",
  seedDescription: "Semilla del generador determinista.",
  pointsPerGroupLabel: "Puntos por clase",
  spreadLabel: "Dispersión",
  spreadDescription: "Desviación estándar de cada mancha. Baja: casi separable linealmente. Alta: clases solapadas.",
  scaleCheckboxLabel: "Escalar features (z-score) antes de entrenar",
  regenerateButton: "Reiniciar (misma seed)",
  newSeedButton: "Nueva seed",
  gradientDescentHeading: "Descenso de gradiente",
  learningRateLabel: "Learning rate",
  learningRateHelp:
    "Muy alto puede divergir (la pérdida crece o los pesos se vuelven no finitos); muy bajo converge lentamente.",
  statusLabels: {
    ready: "Listo",
    diverged: "Divergencia",
    converged: "Convergencia",
    limit: "Límite",
    running: "Ejecutando",
    paused: "En pausa",
  },
  statusDetails: {
    noPoints: "No hay puntos de entrenamiento.",
    diverged: "El modelo o la pérdida dejó de ser finito.",
    converged: (iteration) => `Alcanzada en la iteración ${iteration}.`,
    limit: (max) => `Se alcanzaron ${max} iteraciones sin convergencia.`,
    running: (iteration, max) => `Iteración ${iteration} de ${max}.`,
    paused: (iteration) => `Detenido en la iteración ${iteration}.`,
    readyToStart: "El modelo parte con pesos e intercepto iguales a cero.",
  },
  statusPrefix: "Estado:",
  actionsHelpSuffix: "Atajo: barra espaciadora inicia o pausa (si el foco no está en un campo o control de texto).",
  disabledReasons: {
    noPoints: "No hay puntos de entrenamiento.",
    finished: (statusLower) => `El entrenamiento terminó con estado: ${statusLower}. Reinícialo para continuar.`,
    playing: "Pausa la reproducción automática para usar acciones manuales.",
    reducedMotion: "La reproducción automática está desactivada por la preferencia de movimiento reducido.",
    available: "Los controles de entrenamiento están disponibles.",
  },
  playButton: "Iniciar",
  pauseButton: "Pausar",
  stepButton: "Avanzar 1 iteración",
  runToConvergenceButton: "Ejecutar hasta convergencia",
  resetTrainingButton: "Reiniciar entrenamiento",
  announcements: {
    datasetRegenerated: "Dataset regenerado. Descenso de gradiente reiniciado.",
    scalingChanged: "Escalado de features cambiado. Descenso de gradiente reiniciado.",
    paused: "Descenso de gradiente en pausa.",
    reducedMotionBlocked:
      "La reproducción automática está desactivada por tu preferencia de movimiento reducido. Usa «Avanzar 1 iteración» o «Ejecutar hasta convergencia».",
    started: "Descenso de gradiente iniciado.",
    diverged: "El descenso de gradiente diverge con este learning rate. Bájalo y reinicia el entrenamiento.",
    converged: (iteration) => `Convergencia alcanzada en la iteración ${iteration}.`,
    limitReached: "Límite de iteraciones alcanzado sin convergencia.",
    trainingReset: "Descenso de gradiente reiniciado.",
  },

  chartTitle: "Puntos de entrenamiento y frontera de decisión lineal",
  chartSummaryEmpty: "Sin puntos de entrenamiento todavía.",
  chartSummaryWithBoundary: (count, correct, threshold) =>
    `${count} puntos de entrenamiento en 2 clases. La frontera lineal clasifica correctamente ${correct} de ${count} puntos con el umbral actual (${threshold}).`,
  chartSummaryNoBoundary: (count) =>
    `${count} puntos de entrenamiento. El modelo todavía no define una frontera lineal (pesos en cero o degenerados).`,
  classLabel: (label) => `Clase ${label}`,
  chartCaption: (
    <>
      La línea sólida es la frontera de decisión (<code>w·x + b = 0</code>). Los puntos con un
      anillo rojo están mal clasificados con el modelo y el umbral actuales.
    </>
  ),
  lossChartTitle: "Evolución de la pérdida (log-loss) por iteración",
  lossChartXLabel: "Iteración",
  lossChartYLabel: "Log-loss",
  lossChartSummaryEmpty: "Todavía no hay iteraciones registradas.",
  lossChartSummary: (iterations, last, first, diverging) =>
    `Pérdida (log-loss) tras ${iterations} iteraciones: ${last}, partiendo de ${first}.` +
    (diverging ? " El entrenamiento diverge: baja el learning rate y reinicia." : ""),
};

const en: LogisticRegressionContent = {
  algorithmSummary: {
    what: "Draws a line that separates two classes and computes, for any point, the probability of belonging to each side of that line.",
    useCase:
      "Classify into two categories (spam/not spam, approve/reject, click/no click) when, beyond the label, you also care how confident the prediction is.",
  },
  intro: (
    <>
      Draws a <strong>linear boundary</strong> that separates two classes and predicts the
      probability of belonging to each one. <strong>Synthetic</strong> dataset, with a
      deterministic seed.
    </>
  ),
  section1Title: "From a line to a probability",
  linearCombination: {
    term: "Linear combination",
    formula: "z = w₁·x + w₂·y + b",
    body: (
      <>
        The same boundary the playground draws when <code>z = 0</code>.
      </>
    ),
  },
  sigmoid: {
    term: "Sigmoid",
    formula: "σ(z) = 1 / (1 + e⁻ᶻ)",
    body: (
      <>
        Squashes <code>z</code> into a probability in (0, 1). At <code>z = 0</code>, σ(z) = 0.5.
      </>
    ),
  },
  trainingNote: {
    label: "Training",
    body: (
      <>
        Gradient descent on the <strong>log-loss</strong> (binary cross-entropy); the gradient has
        the same shape as in linear regression: <code>(prediction − actual) · feature</code>. It
        stops after 500 iterations or an improvement {"<"} 1e-7.
      </>
    ),
  },
  section2Title: "How the fit is measured",
  logLoss: {
    term: "Log-loss",
    formula: "-[y·log(p) + (1-y)·log(1-p)]",
    body: "Penalizes a confident, wrong prediction more heavily. 0 is a perfect fit.",
  },
  metricsTooltipLabel: "When precision or recall are undefined",
  metricsTooltipText:
    "If the model never predicts a positive, precision has no denominator; if there are no real positives, neither does recall. This demo shows that as “undefined,” never as 0.",
  metricsTerm: "Accuracy, precision, recall, F1",
  metricsBody: "With a 0.5 threshold over the confusion matrix for the whole visible dataset (details in fundamentals).",
  section3Title: "Compared to KNN and the decision tree",
  linearSeparability: {
    term: "Assumes linear separability",
    body: "Raise the blob spread: once they overlap, the log-loss stalls instead of dropping — unlike KNN or the decision tree, which draw curved boundaries.",
  },
  compactModel: {
    term: "Compact model",
    body: (
      <>
        Just <strong>three numbers</strong> (two weights, one intercept): cheaper to evaluate than
        storing the whole dataset (KNN) or a tree.
      </>
    ),
  },
  scaleSensitive: {
    term: "Sensitive to scaling",
    body: 'Turn on "Scale features (z-score)" and compare iterations to convergence with the same learning rate.',
  },
  almostSeparable: {
    term: "Nearly separable data",
    body: "Without regularization, weights can grow without bound. The demo stops training if they stop being finite and flags it as divergence.",
  },
  wikipediaLink: "Logistic regression — Wikipedia",
  deepLearningBookLink:
    "Goodfellow, Bengio, Courville — Deep Learning, ch. 6 (sigmoid units and cross-entropy)",

  trainingHeading: "Training",
  lossHeading: "Loss",
  metricsPanelTitle: "Current model metrics (gradient descent)",
  metricLabels: {
    weightX: "Weight x",
    weightY: "Weight y",
    bias: "Intercept",
    logLoss: "Log-loss",
    iteration: "Iteration",
    accuracy: "Accuracy",
    precision: "Precision",
    recall: "Recall",
    f1: "F1",
  },
  undefinedValue: "undefined",
  accuracyDescription: (threshold, crossCheck) =>
    `Decision threshold: ${threshold}. Cross-check: ${crossCheck}.`,
  noPositivePredictions: "No positive predictions.",
  noActualPositives: "No real positives.",
  datasetGenerationTitle: "Dataset generation",
  datasetGenerationBody:
    "Two Gaussian blobs (class 0 and class 1). Changing these controls generates a new dataset and resets gradient descent.",
  seedLabel: "Seed",
  seedDescription: "Seed for the deterministic generator.",
  pointsPerGroupLabel: "Points per class",
  spreadLabel: "Spread",
  spreadDescription: "Standard deviation of each blob. Low: nearly linearly separable. High: overlapping classes.",
  scaleCheckboxLabel: "Scale features (z-score) before training",
  regenerateButton: "Reset (same seed)",
  newSeedButton: "New seed",
  gradientDescentHeading: "Gradient descent",
  learningRateLabel: "Learning rate",
  learningRateHelp:
    "Too high can diverge (the loss grows or the weights stop being finite); too low converges slowly.",
  statusLabels: {
    ready: "Ready",
    diverged: "Diverged",
    converged: "Converged",
    limit: "Limit",
    running: "Running",
    paused: "Paused",
  },
  statusDetails: {
    noPoints: "No training points.",
    diverged: "The model or the loss stopped being finite.",
    converged: (iteration) => `Reached at iteration ${iteration}.`,
    limit: (max) => `Reached ${max} iterations without converging.`,
    running: (iteration, max) => `Iteration ${iteration} of ${max}.`,
    paused: (iteration) => `Stopped at iteration ${iteration}.`,
    readyToStart: "The model starts with weights and intercept equal to zero.",
  },
  statusPrefix: "Status:",
  actionsHelpSuffix: "Shortcut: spacebar starts or pauses (if focus isn't in a text field or control).",
  disabledReasons: {
    noPoints: "No training points.",
    finished: (statusLower) => `Training finished with status: ${statusLower}. Reset it to continue.`,
    playing: "Pause autoplay to use manual actions.",
    reducedMotion: "Autoplay is disabled due to your reduced-motion preference.",
    available: "Training controls are available.",
  },
  playButton: "Start",
  pauseButton: "Pause",
  stepButton: "Step 1 iteration",
  runToConvergenceButton: "Run to convergence",
  resetTrainingButton: "Reset training",
  announcements: {
    datasetRegenerated: "Dataset regenerated. Gradient descent reset.",
    scalingChanged: "Feature scaling changed. Gradient descent reset.",
    paused: "Gradient descent paused.",
    reducedMotionBlocked:
      "Autoplay is disabled due to your reduced-motion preference. Use “Step 1 iteration” or “Run to convergence.”",
    started: "Gradient descent started.",
    diverged: "Gradient descent diverges with this learning rate. Lower it and restart training.",
    converged: (iteration) => `Convergence reached at iteration ${iteration}.`,
    limitReached: "Iteration limit reached without convergence.",
    trainingReset: "Gradient descent reset.",
  },

  chartTitle: "Training points and linear decision boundary",
  chartSummaryEmpty: "No training points yet.",
  chartSummaryWithBoundary: (count, correct, threshold) =>
    `${count} training points across 2 classes. The linear boundary correctly classifies ${correct} of ${count} points at the current threshold (${threshold}).`,
  chartSummaryNoBoundary: (count) =>
    `${count} training points. The model doesn't define a linear boundary yet (zero or degenerate weights).`,
  classLabel: (label) => `Class ${label}`,
  chartCaption: (
    <>
      The solid line is the decision boundary (<code>w·x + b = 0</code>). Points with a red ring
      are misclassified by the current model and threshold.
    </>
  ),
  lossChartTitle: "Loss (log-loss) evolution per iteration",
  lossChartXLabel: "Iteration",
  lossChartYLabel: "Log-loss",
  lossChartSummaryEmpty: "No iterations recorded yet.",
  lossChartSummary: (iterations, last, first, diverging) =>
    `Loss (log-loss) after ${iterations} iterations: ${last}, starting from ${first}.` +
    (diverging ? " Training is diverging: lower the learning rate and restart." : ""),
};

const content: Record<Locale, LogisticRegressionContent> = { es, en };

export function getLogisticRegressionContent(locale: Locale): LogisticRegressionContent {
  return content[locale];
}
