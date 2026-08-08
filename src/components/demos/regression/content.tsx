import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";

interface TermCard {
  term: ReactNode;
  formula?: ReactNode;
  body: ReactNode;
}

interface RegressionContent {
  algorithmSummary: { what: string; useCase: string };
  section1: { title: string; lead: string };
  prediction: TermCard;
  errorResidual: TermCard;
  unitsExampleNote: { label: string; body: ReactNode };
  section2: { title: string; lead: string };
  closedForm: TermCard;
  gradientDescent: TermCard;
  whenItStopsNote: { label: string; body: ReactNode };
  edgeCaseNote: { label: string; body: ReactNode };
  section3: { title: string; lead: string };
  mse: TermCard;
  rSquared: TermCard;
  rSquaredTooltipLabel: string;
  rSquaredTooltipText: string;
  inThisDemoNote: { label: string; body: ReactNode };
  wikipediaLink: string;
  deepLearningBookLink: string;

  trainingHeading: string;
  lossHeading: string;
  zeroVarianceWarning: string;
  metricsPanelTitle: string;
  metricLabels: {
    slope: string;
    intercept: string;
    mse: string;
    rSquared: string;
    iteration: string;
    slopeDelta: string;
    interceptDelta: string;
  };
  rSquaredUndefinedDescription: string;
  slopeDeltaDescription: string;
  datasetGenerationTitle: string;
  datasetGenerationBody: string;
  seedLabel: string;
  seedDescription: string;
  pointCountLabel: string;
  noiseLabel: string;
  noiseDescription: string;
  addOutliersLabel: (count: number) => string;
  regenerateButton: string;
  newSeedButton: string;
  editPointsHeading: string;
  undoShortcutHelp: string;
  gradientDescentHeading: string;
  learningRateLabel: string;
  learningRateHelp: string;
  statusPrefix: string;
  actionsHelpSuffix: string;
  playButton: string;
  pauseButton: string;
  stepButton: string;
  runToConvergenceButton: string;
  resetTrainingButton: string;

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
  disabledReasons: {
    noPoints: string;
    finished: (statusLower: string) => string;
    playing: string;
    reducedMotion: string;
    available: string;
  };
  announcements: {
    datasetRegenerated: string;
    pointsUndone: string;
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
  chartSummaryGdFinite: (count: number, slope: string, intercept: string) => string;
  chartSummaryGdNotFinite: (count: number) => string;
  chartSummaryOlsFinite: (slope: string, intercept: string) => string;
  chartSummaryOlsNotFiniteDomain: string;
  chartSummaryOlsUndefined: string;
  legend: {
    datasetPoint: string;
    outlier: string;
    gradientDescent: string;
    optimal: string;
  };

  lossChartTitle: string;
  lossChartXLabel: string;
  lossChartYLabel: string;
  lossChartSummaryEmpty: string;
  lossChartSummary: (iterations: number, last: string, first: string, hitNumericLimit: boolean) => string;

  pointsTableCaption: string;
  actionsHeader: string;
  xCoordinateLabel: (index: number) => string;
  yCoordinateLabel: (index: number) => string;
  removeButton: string;
  removePointLabel: (index: number) => string;
  addPointButton: string;
}

const es: RegressionContent = {
  algorithmSummary: {
    what: "Aprende una recta ŷ = m·x + b: dado un valor de x, usa la pendiente m y el intercepto b para predecir un valor numérico ŷ.",
    useCase:
      "Estimar una cantidad numérica (precio, temperatura, demanda) a partir de una sola variable, cuando la relación entre ambas es aproximadamente una línea recta.",
  },
  section1: {
    title: "Qué significa la mejor recta",
    lead: "Para cada punto, la recta produce una predicción. El algoritmo elige la pendiente y el intercepto que hacen pequeños los errores de todas esas predicciones.",
  },
  prediction: {
    term: "Predicción",
    formula: "ŷᵢ = m·xᵢ + b",
    body: (
      <>
        <code>m</code> indica cuánto cambia la predicción cuando <code>x</code> aumenta una
        unidad; <code>b</code> es la predicción cuando <code>x = 0</code>.
      </>
    ),
  },
  errorResidual: {
    term: "Error o residuo",
    formula: "eᵢ = ŷᵢ − yᵢ",
    body: "Es la distancia vertical entre la predicción y el valor real. La regresión minimiza el promedio de sus cuadrados para que errores positivos y negativos no se cancelen.",
  },
  unitsExampleNote: {
    label: "Ejemplo con unidades",
    body: (
      <>
        Para predecir el precio de un viaje en taxi, <code>x</code> puede ser la distancia en
        kilómetros y <code>y</code> el precio real en pesos. Si la recta aprendida es{" "}
        <code>ŷ = 100x + 150</code>, la pendiente es <code>100 pesos/km</code> y el intercepto es
        un costo inicial de <code>150 pesos</code>. Para un viaje de <code>4 km</code>, predice{" "}
        <code>550 pesos</code>; si el precio real fue <code>520 pesos</code>, el residuo es{" "}
        <code>550 − 520 = 30 pesos</code>.
      </>
    ),
  },
  section2: {
    title: "Cómo aprende m y b",
    lead: "En regresión lineal simple con error cuadrático, los dos métodos buscan exactamente el mismo mínimo. La diferencia está en cómo llegan a él.",
  },
  closedForm: {
    term: "Solución cerrada",
    formula: (
      <span className="flex flex-col gap-1">
        <span>m = Σ(xᵢ−x̄)(yᵢ−ȳ) / Σ(xᵢ−x̄)²</span>
        <span>b = ȳ − m·x̄</span>
      </span>
    ),
    body: (
      <>
        Calcula el resultado directamente. El numerador mide si <code>x</code> e <code>y</code>{" "}
        varían juntas (covarianza); el denominador mide cuánto varía <code>x</code>. Es la opción
        natural para este problema pequeño y con una sola variable.
      </>
    ),
  },
  gradientDescent: {
    term: "Descenso de gradiente",
    formula: (
      <span className="flex flex-col gap-1">
        <span>m ← m − α·(2/n)Σ eᵢxᵢ</span>
        <span>b ← b − α·(2/n)Σ eᵢ</span>
      </span>
    ),
    body: (
      <>
        Empieza con <code>m = 0</code> y <code>b = 0</code>. En cada iteración calcula hacia dónde
        aumenta el MSE y mueve ambos parámetros en sentido contrario. <code>α</code> es el
        learning rate: controla el tamaño de cada paso. Se usa cuando una solución directa no
        existe o resulta demasiado costosa, y aquí permite observar el aprendizaje paso a paso.
      </>
    ),
  },
  whenItStopsNote: {
    label: "Cuándo se detiene",
    body: (
      <>
        La demo para cuando la mejora del MSE entre dos pasos es menor que <code>0.0001</code> o
        al llegar a 100 iteraciones. Un learning rate demasiado grande puede saltar sobre el
        mínimo y hacer que el error crezca.
      </>
    ),
  },
  edgeCaseNote: {
    label: "Caso límite",
    body: (
      <>
        Si todos los puntos tienen la misma <code>x</code>, el denominador de la fórmula de{" "}
        <code>m</code> es cero y no existe una pendiente única. La demo lo indica y muestra como
        referencia la recta horizontal <code>ŷ = ȳ</code>.
      </>
    ),
  },
  section3: {
    title: "Cómo se mide el resultado",
    lead: "Las dos métricas describen el ajuste desde perspectivas distintas: error en las unidades de y y mejora frente a una predicción básica.",
  },
  mse: {
    term: "MSE: tamaño del error",
    formula: "MSE = (1/n) Σ(yᵢ − ŷᵢ)²",
    body: "Es el promedio de los residuos al cuadrado y es la cantidad que el algoritmo minimiza. Cero significa que todos los puntos caen sobre la recta; cuanto menor sea, mejor.",
  },
  rSquared: {
    term: "R²: mejora frente a la media",
    formula: "R² = 1 − Σ(yᵢ−ŷᵢ)² / Σ(yᵢ−ȳ)²",
    body: (
      <>
        El numerador es el error de la recta (<code>SSres</code>) y el denominador es el error que
        habría al predecir siempre la media <code>ȳ</code> (<code>SStot</code>). Un valor de 1 es
        perfecto, 0 no mejora esa media y un valor negativo es peor que usarla.
      </>
    ),
  },
  rSquaredTooltipLabel: "Cuándo R² no está definido",
  rSquaredTooltipText:
    "Si todos los puntos comparten el mismo valor de y, el denominador es cero y R² queda indefinido: esta demo lo muestra como «indefinido», nunca como 0 o 1.",
  inThisDemoNote: {
    label: "En esta demo",
    body: "MSE y R² se calculan sobre todos los puntos visibles. No miden todavía cómo funcionaría la recta con datos nuevos; para eso se necesita separar datos de entrenamiento y de test.",
  },
  wikipediaLink: "Ordinary least squares — Wikipedia",
  deepLearningBookLink:
    "Goodfellow, Bengio, Courville — Deep Learning, cap. 4 (optimización numérica y descenso de gradiente)",

  trainingHeading: "Entrenamiento",
  lossHeading: "Pérdida",
  zeroVarianceWarning:
    "La varianza de x es cero: todos los puntos comparten la misma coordenada x, así que no existe una única recta de mínimos cuadrados. Edita algún punto para que los valores de x difieran.",
  metricsPanelTitle: "Métricas del modelo actual (descenso de gradiente)",
  metricLabels: {
    slope: "Pendiente",
    intercept: "Intercepto",
    mse: "MSE",
    rSquared: "R²",
    iteration: "Iteración",
    slopeDelta: "Δ pendiente vs. óptima",
    interceptDelta: "Δ intercepto vs. óptima",
  },
  rSquaredUndefinedDescription: "Indefinido: la varianza de y es cero.",
  slopeDeltaDescription: "Diferencia absoluta respecto a la solución cerrada (mínimos cuadrados).",
  datasetGenerationTitle: "Generación del dataset",
  datasetGenerationBody: "Cambiar estos controles genera un dataset sintético nuevo y reinicia el descenso de gradiente.",
  seedLabel: "Seed",
  seedDescription: "Semilla del generador determinista.",
  pointCountLabel: "Cantidad de puntos",
  noiseLabel: "Ruido",
  noiseDescription: "Desviación estándar del ruido gaussiano añadido a y.",
  addOutliersLabel: (count) => `Añadir ${count} outliers de ejemplo`,
  regenerateButton: "Reiniciar (misma seed)",
  newSeedButton: "Nueva seed",
  editPointsHeading: "Editar puntos",
  undoShortcutHelp: "Atajo: Ctrl/Cmd+Z deshace la última edición confirmada (si el foco no está en un campo de texto).",
  gradientDescentHeading: "Descenso de gradiente",
  learningRateLabel: "Learning rate",
  learningRateHelp: "Muy alto puede divergir (la pérdida crece); muy bajo converge lentamente.",
  statusPrefix: "Estado:",
  actionsHelpSuffix: "Atajo: barra espaciadora inicia o pausa (si el foco no está en un campo o control de texto).",
  playButton: "Iniciar",
  pauseButton: "Pausar",
  stepButton: "Avanzar 1 iteración",
  runToConvergenceButton: "Ejecutar hasta convergencia",
  resetTrainingButton: "Reiniciar entrenamiento",

  statusLabels: {
    ready: "Listo",
    diverged: "Límite numérico",
    converged: "Convergencia",
    limit: "Límite",
    running: "Ejecutando",
    paused: "En pausa",
  },
  statusDetails: {
    noPoints: "Añade al menos un punto para entrenar.",
    diverged: "El cálculo dejó de ser representable con un número finito.",
    converged: (iteration) => `Alcanzada en la iteración ${iteration}.`,
    limit: (max) => `Se alcanzaron ${max} iteraciones sin convergencia.`,
    running: (iteration, max) => `Iteración ${iteration} de ${max}.`,
    paused: (iteration) => `Detenido en la iteración ${iteration}.`,
    readyToStart: "El modelo parte con pendiente e intercepto iguales a cero.",
  },
  disabledReasons: {
    noPoints: "Añade al menos un punto para entrenar.",
    finished: (statusLower) => `El entrenamiento terminó con estado: ${statusLower}. Reinícialo para continuar.`,
    playing: "Pausa la reproducción automática para usar acciones manuales.",
    reducedMotion: "La reproducción automática está desactivada por la preferencia de movimiento reducido.",
    available: "Los controles de entrenamiento están disponibles.",
  },
  announcements: {
    datasetRegenerated: "Dataset regenerado. Descenso de gradiente reiniciado.",
    pointsUndone: "Última edición de puntos deshecha.",
    paused: "Descenso de gradiente en pausa.",
    reducedMotionBlocked:
      "La reproducción automática está desactivada por tu preferencia de movimiento reducido. Usa «Avanzar 1 iteración» o «Ejecutar hasta convergencia».",
    started: "Descenso de gradiente iniciado.",
    diverged: "El entrenamiento se detuvo porque el cálculo dejó de ser representable con un número finito.",
    converged: (iteration) => `Convergencia alcanzada en la iteración ${iteration}.`,
    limitReached: "Límite de iteraciones alcanzado sin convergencia.",
    trainingReset: "Descenso de gradiente reiniciado.",
  },

  chartTitle: "Dispersión de puntos con línea de ajuste",
  chartSummaryEmpty: "Sin puntos en el dataset todavía.",
  chartSummaryGdFinite: (count, slope, intercept) =>
    `${count} puntos. Línea de descenso de gradiente: pendiente ${slope}, intercepto ${intercept}.`,
  chartSummaryGdNotFinite: (count) =>
    `${count} puntos. La línea de descenso de gradiente no se dibuja: diverge con este learning rate (valores no finitos).`,
  chartSummaryOlsFinite: (slope, intercept) =>
    ` Línea óptima (mínimos cuadrados): pendiente ${slope}, intercepto ${intercept}.`,
  chartSummaryOlsNotFiniteDomain: " La línea de mínimos cuadrados no se dibuja porque sus extremos no son finitos en este dominio.",
  chartSummaryOlsUndefined: " La solución de mínimos cuadrados no está definida porque todos los puntos comparten la misma x.",
  legend: {
    datasetPoint: "Punto del dataset",
    outlier: "Outlier",
    gradientDescent: "Descenso de gradiente (línea sólida)",
    optimal: "Óptima / mínimos cuadrados (discontinua)",
  },

  lossChartTitle: "Evolución de la pérdida (MSE) por iteración",
  lossChartXLabel: "Iteración",
  lossChartYLabel: "MSE",
  lossChartSummaryEmpty: "Todavía no hay iteraciones registradas.",
  lossChartSummary: (iterations, last, first, hitNumericLimit) =>
    `Pérdida (MSE) tras ${iterations} iteraciones: ${last}, partiendo de ${first}.` +
    (hitNumericLimit ? " El cálculo alcanzó el límite numérico de JavaScript." : ""),

  pointsTableCaption: "Tabla editable de puntos del dataset: coordenadas x e y, con opción de eliminar cada punto.",
  actionsHeader: "Acciones",
  xCoordinateLabel: (index) => `Coordenada x del punto ${index}`,
  yCoordinateLabel: (index) => `Coordenada y del punto ${index}`,
  removeButton: "Eliminar",
  removePointLabel: (index) => `Eliminar punto ${index}`,
  addPointButton: "Añadir punto",
};

const en: RegressionContent = {
  algorithmSummary: {
    what: "Learns a line ŷ = m·x + b: given a value of x, it uses the slope m and intercept b to predict a numeric value ŷ.",
    useCase:
      "Estimate a numeric quantity (price, temperature, demand) from a single variable, when the relationship between the two is roughly a straight line.",
  },
  section1: {
    title: "What the best line means",
    lead: "For each point, the line produces a prediction. The algorithm picks the slope and intercept that make the errors of all those predictions small.",
  },
  prediction: {
    term: "Prediction",
    formula: "ŷᵢ = m·xᵢ + b",
    body: (
      <>
        <code>m</code> tells you how much the prediction changes when <code>x</code> increases by
        one unit; <code>b</code> is the prediction when <code>x = 0</code>.
      </>
    ),
  },
  errorResidual: {
    term: "Error or residual",
    formula: "eᵢ = ŷᵢ − yᵢ",
    body: "It's the vertical distance between the prediction and the actual value. Regression minimizes the average of their squares so positive and negative errors don't cancel out.",
  },
  unitsExampleNote: {
    label: "Example with units",
    body: (
      <>
        To predict the price of a taxi ride, <code>x</code> could be the distance in kilometers
        and <code>y</code> the actual price in dollars. If the learned line is{" "}
        <code>ŷ = 100x + 150</code>, the slope is <code>$100/km</code> and the intercept is a
        starting cost of <code>$150</code>. For a <code>4 km</code> ride, it predicts{" "}
        <code>$550</code>; if the actual price was <code>$520</code>, the residual is{" "}
        <code>550 − 520 = $30</code>.
      </>
    ),
  },
  section2: {
    title: "How m and b are learned",
    lead: "In simple linear regression with squared error, both methods search for exactly the same minimum. The difference is how they get there.",
  },
  closedForm: {
    term: "Closed-form solution",
    formula: (
      <span className="flex flex-col gap-1">
        <span>m = Σ(xᵢ−x̄)(yᵢ−ȳ) / Σ(xᵢ−x̄)²</span>
        <span>b = ȳ − m·x̄</span>
      </span>
    ),
    body: (
      <>
        Computes the result directly. The numerator measures whether <code>x</code> and{" "}
        <code>y</code> vary together (covariance); the denominator measures how much <code>x</code>{" "}
        varies. It’s the natural choice for this small, single-variable problem.
      </>
    ),
  },
  gradientDescent: {
    term: "Gradient descent",
    formula: (
      <span className="flex flex-col gap-1">
        <span>m ← m − α·(2/n)Σ eᵢxᵢ</span>
        <span>b ← b − α·(2/n)Σ eᵢ</span>
      </span>
    ),
    body: (
      <>
        Starts with <code>m = 0</code> and <code>b = 0</code>. Each iteration computes which
        direction increases the MSE and moves both parameters the opposite way. <code>α</code> is
        the learning rate: it controls the size of each step. It’s used when a direct solution
        doesn’t exist or is too costly, and here it lets you watch the learning happen step by
        step.
      </>
    ),
  },
  whenItStopsNote: {
    label: "When it stops",
    body: (
      <>
        The demo stops when the MSE improvement between two steps is smaller than{" "}
        <code>0.0001</code> or after 100 iterations. A learning rate that’s too large can jump
        over the minimum and make the error grow.
      </>
    ),
  },
  edgeCaseNote: {
    label: "Edge case",
    body: (
      <>
        If every point has the same <code>x</code>, the denominator of the <code>m</code> formula
        is zero and there’s no single slope. The demo flags this and shows the horizontal line{" "}
        <code>ŷ = ȳ</code> as a reference.
      </>
    ),
  },
  section3: {
    title: "How the result is measured",
    lead: "The two metrics describe the fit from different angles: error in y's units, and improvement over a basic prediction.",
  },
  mse: {
    term: "MSE: error size",
    formula: "MSE = (1/n) Σ(yᵢ − ŷᵢ)²",
    body: "It's the average of the squared residuals, and it's the quantity the algorithm minimizes. Zero means every point falls on the line; the lower, the better.",
  },
  rSquared: {
    term: "R²: improvement over the mean",
    formula: "R² = 1 − Σ(yᵢ−ŷᵢ)² / Σ(yᵢ−ȳ)²",
    body: (
      <>
        The numerator is the line’s error (<code>SSres</code>) and the denominator is the error
        you’d get by always predicting the mean <code>ȳ</code> (<code>SStot</code>). A value of 1
        is perfect, 0 doesn’t improve on that mean, and a negative value is worse than using it.
      </>
    ),
  },
  rSquaredTooltipLabel: "When R² is undefined",
  rSquaredTooltipText:
    "If every point shares the same y value, the denominator is zero and R² is undefined: this demo shows that as “undefined,” never as 0 or 1.",
  inThisDemoNote: {
    label: "In this demo",
    body: "MSE and R² are computed over every visible point. They don't yet measure how the line would perform on new data; that requires splitting training and test data.",
  },
  wikipediaLink: "Ordinary least squares — Wikipedia",
  deepLearningBookLink:
    "Goodfellow, Bengio, Courville — Deep Learning, ch. 4 (numerical optimization and gradient descent)",

  trainingHeading: "Training",
  lossHeading: "Loss",
  zeroVarianceWarning:
    "The variance of x is zero: every point shares the same x coordinate, so there's no single least-squares line. Edit a point so the x values differ.",
  metricsPanelTitle: "Current model metrics (gradient descent)",
  metricLabels: {
    slope: "Slope",
    intercept: "Intercept",
    mse: "MSE",
    rSquared: "R²",
    iteration: "Iteration",
    slopeDelta: "Δ slope vs. optimal",
    interceptDelta: "Δ intercept vs. optimal",
  },
  rSquaredUndefinedDescription: "Undefined: the variance of y is zero.",
  slopeDeltaDescription: "Absolute difference from the closed-form (least-squares) solution.",
  datasetGenerationTitle: "Dataset generation",
  datasetGenerationBody: "Changing these controls generates a new synthetic dataset and resets gradient descent.",
  seedLabel: "Seed",
  seedDescription: "Seed for the deterministic generator.",
  pointCountLabel: "Point count",
  noiseLabel: "Noise",
  noiseDescription: "Standard deviation of the Gaussian noise added to y.",
  addOutliersLabel: (count) => `Add ${count} example outliers`,
  regenerateButton: "Reset (same seed)",
  newSeedButton: "New seed",
  editPointsHeading: "Edit points",
  undoShortcutHelp: "Shortcut: Ctrl/Cmd+Z undoes the last confirmed edit (if focus isn't in a text field).",
  gradientDescentHeading: "Gradient descent",
  learningRateLabel: "Learning rate",
  learningRateHelp: "Too high can diverge (the loss grows); too low converges slowly.",
  statusPrefix: "Status:",
  actionsHelpSuffix: "Shortcut: spacebar starts or pauses (if focus isn't in a text field or control).",
  playButton: "Start",
  pauseButton: "Pause",
  stepButton: "Step 1 iteration",
  runToConvergenceButton: "Run to convergence",
  resetTrainingButton: "Reset training",

  statusLabels: {
    ready: "Ready",
    diverged: "Numeric limit",
    converged: "Converged",
    limit: "Limit",
    running: "Running",
    paused: "Paused",
  },
  statusDetails: {
    noPoints: "Add at least one point to train.",
    diverged: "The computation stopped being representable with a finite number.",
    converged: (iteration) => `Reached at iteration ${iteration}.`,
    limit: (max) => `Reached ${max} iterations without converging.`,
    running: (iteration, max) => `Iteration ${iteration} of ${max}.`,
    paused: (iteration) => `Stopped at iteration ${iteration}.`,
    readyToStart: "The model starts with slope and intercept equal to zero.",
  },
  disabledReasons: {
    noPoints: "Add at least one point to train.",
    finished: (statusLower) => `Training finished with status: ${statusLower}. Reset it to continue.`,
    playing: "Pause autoplay to use manual actions.",
    reducedMotion: "Autoplay is disabled due to the reduced-motion preference.",
    available: "Training controls are available.",
  },
  announcements: {
    datasetRegenerated: "Dataset regenerated. Gradient descent reset.",
    pointsUndone: "Last point edit undone.",
    paused: "Gradient descent paused.",
    reducedMotionBlocked:
      "Autoplay is disabled due to your reduced-motion preference. Use “Step 1 iteration” or “Run to convergence.”",
    started: "Gradient descent started.",
    diverged: "Training stopped because the computation stopped being representable with a finite number.",
    converged: (iteration) => `Convergence reached at iteration ${iteration}.`,
    limitReached: "Iteration limit reached without convergence.",
    trainingReset: "Gradient descent reset.",
  },

  chartTitle: "Point scatter with fitted line",
  chartSummaryEmpty: "No points in the dataset yet.",
  chartSummaryGdFinite: (count, slope, intercept) =>
    `${count} points. Gradient descent line: slope ${slope}, intercept ${intercept}.`,
  chartSummaryGdNotFinite: (count) =>
    `${count} points. The gradient descent line isn't drawn: it diverges with this learning rate (non-finite values).`,
  chartSummaryOlsFinite: (slope, intercept) =>
    ` Optimal line (least squares): slope ${slope}, intercept ${intercept}.`,
  chartSummaryOlsNotFiniteDomain: " The least-squares line isn't drawn because its endpoints aren't finite in this domain.",
  chartSummaryOlsUndefined: " The least-squares solution is undefined because every point shares the same x.",
  legend: {
    datasetPoint: "Dataset point",
    outlier: "Outlier",
    gradientDescent: "Gradient descent (solid line)",
    optimal: "Optimal / least squares (dashed)",
  },

  lossChartTitle: "Loss (MSE) evolution per iteration",
  lossChartXLabel: "Iteration",
  lossChartYLabel: "MSE",
  lossChartSummaryEmpty: "No iterations recorded yet.",
  lossChartSummary: (iterations, last, first, hitNumericLimit) =>
    `Loss (MSE) after ${iterations} iterations: ${last}, starting from ${first}.` +
    (hitNumericLimit ? " The computation reached JavaScript's numeric limit." : ""),

  pointsTableCaption: "Editable table of dataset points: x and y coordinates, with the option to remove each point.",
  actionsHeader: "Actions",
  xCoordinateLabel: (index) => `x coordinate of point ${index}`,
  yCoordinateLabel: (index) => `y coordinate of point ${index}`,
  removeButton: "Remove",
  removePointLabel: (index) => `Remove point ${index}`,
  addPointButton: "Add point",
};

const content: Record<Locale, RegressionContent> = { es, en };

export function getRegressionContent(locale: Locale): RegressionContent {
  return content[locale];
}
