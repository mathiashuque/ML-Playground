import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";

interface TermCard {
  term: ReactNode;
  formula?: string;
  body: ReactNode;
}

interface FundamentalsContent {
  algorithmSummary: { what: string; useCase: string };
  coreIdeaLabel: string;
  coreIdeaBody: ReactNode;
  tourNavLabel: string;
  tourSteps: { number: string; title: string; text: string }[];
  section1Title: string;
  trainCard: TermCard;
  validationCard: TermCard;
  testCard: TermCard;
  dataLeakageCard: TermCard;
  module1Note: { label: string; body: ReactNode };
  section2Title: string;
  accuracyCard: TermCard;
  precisionCard: TermCard;
  recallCard: TermCard;
  f1Card: TermCard;
  undefinedNotZeroNote: { label: string; body: ReactNode };
  section3Title: string;
  underfittingCard: TermCard;
  goodBalanceCard: TermCard;
  overfittingCard: TermCard;
  singleSplitNote: { label: string; body: ReactNode };
  scikitLearnLink: string;
  deepLearningBookLink: string;

  modulesNavLabel: string;
  moduleLabels: { split: string; metrics: string; complexity: string };

  module1Eyebrow: string;
  module1Title: string;
  module1Description: string;
  configurationLabel: string;
  seedLabel: string;
  seedDescription: string;
  newSeedButton: string;
  percentagesHeading: string;
  trainPercentLabel: string;
  validationPercentLabel: string;
  testPercentLabel: string;
  resetSplitButton: string;
  splitErrorText: (sum: number) => string;
  roundingNote: string;
  datasetRegeneratedAnnouncement: string;
  splitRecalculatedAnnouncement: string;
  splitResetAnnouncement: string;
  splitResultLabel: string;
  sampleCountLabel: (count: number, seed: number) => string;
  trainLabel: string;
  validationLabel: string;
  testLabel: string;

  module2Eyebrow: string;
  module2Title: string;
  module2Description: string;
  thresholdEyebrow: string;
  thresholdTitle: string;

  module3Eyebrow: string;
  module3Title: string;
  module3Description: string;

  splitTableCaption: string;
  splitTableColumnHeaders: { index: string; x: string; y: string; partition: string };
  partitionLabels: { train: string; validation: string; test: string };

  confusionPresetLabel: string;
  invertPositiveClassLabel: string;
  matrixCaption: string;
  predictedRealHeader: string;
  positiveColumnHeader: string;
  negativeColumnHeader: string;
  predictedRowLabel: (positive: boolean) => string;
  cellAriaLabel: (rowLabel: string, columnLabel: string, agreement: string) => string;
  cells: {
    truePositive: { rowLabel: string; columnLabel: string };
    falsePositive: { rowLabel: string; columnLabel: string };
    falseNegative: { rowLabel: string; columnLabel: string };
    trueNegative: { rowLabel: string; columnLabel: string };
  };
  hitLabel: string;
  missLabel: string;
  howToReadLabel: string;
  howToReadBody: ReactNode;
  totalSamplesLabel: (total: number) => string;
  undoShortcutHelp: string;
  resetToPresetButton: string;
  csvFilename: (presetId: string, date: string) => string;
  csvHeaders: string[];
  csvRowLabels: { truePositives: string; falsePositives: string; falseNegatives: string; trueNegatives: string };
  undefinedValue: string;
  metricsCalculatedTitle: string;
  metricLabels: { accuracy: string; precision: string; recall: string; f1: string; specificity: string };
  metricUndefinedFor: { samples: string; positivePredictions: string; realPositives: string; precisionOrRecall: string; realNegatives: string };
  metricUndefinedDescription: (definedFor: string) => string;

  whatIsThresholdTitle: string;
  whatIsThresholdBody: string;
  whatDoesEachCurveShowTitle: string;
  whatDoesEachCurveShowBody: string;
  rocSummary: (sampleCount: number, auc: string) => string;
  prSummary: (auc: string) => string;
  areaUnderCurveTitle: string;
  aucRocLabel: string;
  aucPrLabel: string;
  aucUndefinedDescription: string;
  aucRocDescription: string;
  aucPrDescription: string;
  curvesNote: (sampleCount: number, tp: number, fp: number, fn: number, tn: number) => string;
  rocChartTitle: string;
  rocXLabel: string;
  rocYLabel: string;
  prChartTitle: string;
  prXLabel: string;
  prYLabel: string;

  complexityLabel: string;
  complexityDescription: string;
  fitFailedMessage: (reason: string) => string;
  fitFailureReasons: {
    tooFewPoints: (required: number, degree: number, count: number) => string;
    nonFiniteCoordinates: string;
    numericallyUnstable: string;
  };
  errorVsValidationTitle: string;
  metricLabelsComplexity: { trainMse: string; validationMse: string; trainR2: string; validationR2: string };
  diagnosisLabel: string;
  diagnosisLabels: { underfitting: string; balanced: string; overfitting: string; undetermined: string };
  diagnosisDescriptions: { underfitting: string; balanced: string; overfitting: string; undetermined: string };
  testSetNote: string;

  complexityChartTitle: string;
  complexityChartSummaryEmpty: string;
  complexityChartSummaryNoModel: (train: number, validation: number, degree: number) => string;
  complexityChartSummaryWithModel: (train: number, validation: number, degree: number) => string;
  legendTrain: string;
  legendValidation: string;
  legendFit: (degree: number) => string;
  nonFiniteCurveMessage: (min: string, max: string) => string;
}

const es: FundamentalsContent = {
  algorithmSummary: {
    what: "Presenta las herramientas que se usan para saber si un modelo funciona: partición de datos, métricas y control de la complejidad.",
    useCase:
      "Distinguir un modelo que generaliza de uno que solo parece bueno porque fue evaluado con los datos equivocados o memorizó el entrenamiento.",
  },
  coreIdeaLabel: "La idea central",
  coreIdeaBody: (
    <>
      Un modelo no se evalúa preguntando cuánto recuerda, sino{" "}
      <strong>qué tan bien responde ante datos que nunca vio</strong>. Para comprobarlo hay que
      separar los datos, elegir una métrica adecuada y vigilar que la complejidad no convierta
      aprendizaje en memorización.
    </>
  ),
  tourNavLabel: "Recorrido de fundamentos",
  tourSteps: [
    { number: "01", title: "Separar", text: "Entrenar, elegir y evaluar con datos distintos." },
    { number: "02", title: "Medir", text: "Leer los aciertos y errores de una clasificación." },
    { number: "03", title: "Diagnosticar", text: "Reconocer underfitting y overfitting." },
  ],
  section1Title: "Train, validation y test",
  trainCard: { term: "Entrenamiento (train)", body: "El modelo usa estos ejemplos para ajustar sus parámetros." },
  validationCard: { term: "Validación", body: "Permite elegir hiperparámetros y complejidad sin mirar el resultado final." },
  testCard: { term: "Test", body: "Se usa una sola vez, al final, para estimar cómo funcionará el modelo con datos nuevos." },
  dataLeakageCard: {
    term: "Data leakage",
    body: "Ocurre cuando información de validación o test influye en el entrenamiento. El resultado parece mejor de lo que realmente es.",
  },
  module1Note: {
    label: "En esta demo",
    body: "El módulo 3 decide el grado del polinomio mirando solo el error de validación, nunca el de test.",
  },
  section2Title: "Cómo leer una clasificación",
  accuracyCard: {
    term: "Accuracy",
    formula: "(VP+VN) / total",
    body: "Proporción total de predicciones correctas. Puede engañar si una clase es mucho más frecuente.",
  },
  precisionCard: {
    term: "Precision",
    formula: "VP / (VP+FP)",
    body: "De todo lo que el modelo marcó como positivo, qué proporción realmente lo era.",
  },
  recallCard: {
    term: "Recall",
    formula: "VP / (VP+FN)",
    body: "De todos los positivos reales, qué proporción logró encontrar el modelo.",
  },
  f1Card: {
    term: "F1",
    formula: "2 × (precision × recall) / (precision + recall)",
    body: "Resume precision y recall en un valor; será bajo si cualquiera de los dos es bajo.",
  },
  undefinedNotZeroNote: {
    label: "Indefinido, no cero",
    body: "Con un denominador en cero (p. ej. el modelo nunca predijo la clase positiva), la métrica se muestra como «indefinido», nunca como 0% o NaN.",
  },
  section3Title: "Complejidad y generalización",
  underfittingCard: {
    term: "Underfitting · demasiado simple",
    body: "El modelo no alcanza a representar el patrón. Comete errores tanto en entrenamiento como en validación.",
  },
  goodBalanceCard: {
    term: "Buen equilibrio",
    body: "El error es bajo y parecido en entrenamiento y validación: lo aprendido se transfiere a datos nuevos.",
  },
  overfittingCard: {
    term: "Overfitting · demasiado complejo",
    body: "El modelo memoriza detalles y ruido. Rinde muy bien al entrenar, pero empeora con datos de validación.",
  },
  singleSplitNote: {
    label: "Una partición no cuenta toda la historia",
    body: "El resultado puede cambiar según qué muestras caigan en cada grupo. La validación cruzada repite este proceso con varias particiones para obtener una estimación más estable.",
  },
  scikitLearnLink: "scikit-learn — Cross-validation: evaluating estimator performance",
  deepLearningBookLink: "Goodfellow, Bengio, Courville — Deep Learning, cap. 5 (capacidad, overfitting y underfitting)",

  modulesNavLabel: "Módulos interactivos",
  moduleLabels: { split: "Partición", metrics: "Métricas", complexity: "Complejidad" },

  module1Eyebrow: "Separar",
  module1Title: "Partición de datos",
  module1Description:
    "Divide el dataset en tres grupos con responsabilidades distintas. El test queda reservado para la evaluación final y no participa en ninguna decisión previa.",
  configurationLabel: "Configuración",
  seedLabel: "Seed",
  seedDescription: "Semilla del generador determinista y de la mezcla.",
  newSeedButton: "Nueva seed",
  percentagesHeading: "Porcentajes (deben sumar 100%)",
  trainPercentLabel: "Entrenamiento %",
  validationPercentLabel: "Validación %",
  testPercentLabel: "Test %",
  resetSplitButton: "Restablecer 70/15/15",
  splitErrorText: (sum) => `La suma actual es ${sum}%. Debe ser exactamente 100% para recalcular la partición.`,
  roundingNote:
    "Los recuentos se redondean a muestras completas. Test recibe el resto para que ninguna muestra se pierda o aparezca dos veces.",
  datasetRegeneratedAnnouncement: "Dataset regenerado con una nueva semilla.",
  splitRecalculatedAnnouncement: "Partición recalculada.",
  splitResetAnnouncement: "Partición restablecida a 70/15/15.",
  splitResultLabel: "Resultado de la partición",
  sampleCountLabel: (count, seed) => `${count} muestras sintéticas · seed ${seed}`,
  trainLabel: "Entrenamiento",
  validationLabel: "Validación",
  testLabel: "Test",

  module2Eyebrow: "Medir",
  module2Title: "Métricas de clasificación",
  module2Description:
    "Cambia la matriz y observa qué pregunta responde cada métrica. El preset desbalanceado demuestra por qué una accuracy alta no siempre significa que el modelo sea útil.",
  thresholdEyebrow: "Cambiar el umbral",
  thresholdTitle: "Curvas ROC y precisión-recall",

  module3Eyebrow: "Diagnosticar",
  module3Title: "Underfitting y overfitting",
  module3Description:
    "Aumenta el grado del polinomio y compara entrenamiento con validación. La meta no es minimizar el error de entrenamiento a cualquier precio, sino conservar un buen resultado con datos no vistos.",

  splitTableCaption: "Tabla de muestras del dataset sintético con la partición (entrenamiento, validación o test) asignada a cada una.",
  splitTableColumnHeaders: { index: "#", x: "x", y: "y", partition: "Partición" },
  partitionLabels: { train: "Entrenamiento", validation: "Validación", test: "Test" },

  confusionPresetLabel: "Preset de matriz",
  invertPositiveClassLabel: "Invertir clase positiva",
  matrixCaption:
    "Las filas son las predicciones del modelo y las columnas son los valores reales. Las celdas de la diagonal son aciertos; las otras dos son errores.",
  predictedRealHeader: "Predicción ↓ / Real →",
  positiveColumnHeader: "Positivo",
  negativeColumnHeader: "Negativo",
  predictedRowLabel: (positive) => `Predicho ${positive ? "positivo" : "negativo"}`,
  cellAriaLabel: (rowLabel, columnLabel, agreement) => `${rowLabel} · ${columnLabel} (${agreement})`,
  cells: {
    truePositive: { rowLabel: "Predicho: positivo", columnLabel: "Real: positivo" },
    falsePositive: { rowLabel: "Predicho: positivo", columnLabel: "Real: negativo" },
    falseNegative: { rowLabel: "Predicho: negativo", columnLabel: "Real: positivo" },
    trueNegative: { rowLabel: "Predicho: negativo", columnLabel: "Real: negativo" },
  },
  hitLabel: "acierto",
  missLabel: "error",
  howToReadLabel: "Cómo leerla",
  howToReadBody: (
    <>
      <strong>VP y VN</strong> son aciertos. <strong>FP</strong> es una falsa alarma y{" "}
      <strong>FN</strong> es un positivo que el modelo no detectó.
    </>
  ),
  totalSamplesLabel: (total) => `Total: ${total} muestras. Edita cualquier recuento y observa qué métricas cambian.`,
  undoShortcutHelp: "Atajo: Ctrl/Cmd+Z deshace la última edición confirmada (si el foco no está en un campo de texto).",
  resetToPresetButton: "Restablecer al preset",
  csvFilename: (presetId, date) => `fundamentos-metricas-${presetId}-${date}.csv`,
  csvHeaders: ["metrica", "valor"],
  csvRowLabels: {
    truePositives: "verdaderos_positivos",
    falsePositives: "falsos_positivos",
    falseNegatives: "falsos_negativos",
    trueNegatives: "verdaderos_negativos",
  },
  undefinedValue: "indefinido",
  metricsCalculatedTitle: "Métricas calculadas sobre la matriz",
  metricLabels: { accuracy: "Accuracy", precision: "Precision", recall: "Recall", f1: "F1", specificity: "Specificity" },
  metricUndefinedFor: {
    samples: "muestras",
    positivePredictions: "predicciones positivas",
    realPositives: "positivos reales",
    precisionOrRecall: "precision o recall definidos",
    realNegatives: "negativos reales",
  },
  metricUndefinedDescription: (definedFor) => `Indefinido: no hay ${definedFor} en esta matriz.`,

  whatIsThresholdTitle: "¿Qué es el umbral?",
  whatIsThresholdBody:
    "Es el puntaje mínimo para predecir “positivo”. Al bajarlo aparecen más positivos: sube el recall, pero también pueden aumentar las falsas alarmas.",
  whatDoesEachCurveShowTitle: "¿Qué muestra cada curva?",
  whatDoesEachCurveShowBody:
    "ROC compara recall con falsas alarmas. Precisión-recall muestra cuánto recall se obtiene sin perder precisión y suele ser más informativa con clases desbalanceadas.",
  rocSummary: (sampleCount, auc) => `Curva ROC sobre ${sampleCount} muestras sintéticas derivadas de la matriz actual. AUC = ${auc}.`,
  prSummary: (auc) => `Curva precisión-recall sobre las mismas muestras. Área bajo la curva (precisión promedio) = ${auc}.`,
  areaUnderCurveTitle: "Área bajo la curva",
  aucRocLabel: "AUC-ROC",
  aucPrLabel: "AUC-PR (precisión promedio)",
  aucUndefinedDescription: "Indefinida: la matriz no tiene a la vez positivos y negativos reales.",
  aucRocDescription: "1.0 es separación perfecta; 0.5 equivale a ordenar al azar.",
  aucPrDescription: "Más sensible que AUC-ROC cuando la clase positiva es minoritaria.",
  curvesNote: (sampleCount, tp, fp, fn, tn) =>
    `Nota: las curvas usan ${sampleCount} puntuaciones sintéticas reproducibles derivadas del preset (${tp} VP, ${fp} FP, ${fn} FN y ${tn} VN). Con un umbral de 0.5 reproducen la matriz mostrada arriba.`,
  rocChartTitle: "Curva ROC (tasa de falsos positivos vs. tasa de verdaderos positivos)",
  rocXLabel: "Tasa de falsos positivos",
  rocYLabel: "Tasa de verdaderos positivos",
  prChartTitle: "Curva precisión-recall",
  prXLabel: "Recall (curva PR)",
  prYLabel: "Precisión (curva PR)",

  complexityLabel: "Complejidad (grado del polinomio)",
  complexityDescription: "Grado 1 dibuja una recta. Al aumentar el grado, la curva puede adaptarse a patrones más complejos y también al ruido.",
  fitFailedMessage: (reason) => `El ajuste no pudo calcularse: ${reason}`,
  fitFailureReasons: {
    tooFewPoints: (required, degree, count) =>
      `Se necesitan al menos ${required} puntos para ajustar un polinomio de grado ${degree}; hay ${count}.`,
    nonFiniteCoordinates: "El dataset contiene coordenadas no finitas.",
    numericallyUnstable: "El sistema es numéricamente inestable para este grado; prueba un grado menor.",
  },
  errorVsValidationTitle: "Error de entrenamiento vs. validación",
  metricLabelsComplexity: {
    trainMse: "MSE entrenamiento",
    validationMse: "MSE validación",
    trainR2: "R² entrenamiento",
    validationR2: "R² validación",
  },
  diagnosisLabel: "Diagnóstico",
  diagnosisLabels: {
    underfitting: "Underfitting",
    balanced: "Balance razonable",
    overfitting: "Overfitting",
    undetermined: "Indeterminado",
  },
  diagnosisDescriptions: {
    underfitting:
      "El modelo no explica ni la mitad de la varianza de sus propios datos de entrenamiento (R² de entrenamiento < 0.5): es demasiado simple para el patrón. Sube el grado.",
    balanced:
      "El error de entrenamiento y de validación son similares: el modelo generaliza razonablemente a datos que no vio para ajustarse.",
    overfitting:
      "El modelo explica bien el entrenamiento pero pierde precisión notable en validación: memorizó ruido específico del conjunto de entrenamiento. Baja el grado.",
    undetermined: "No se puede diagnosticar todavía: falta un ajuste válido o datos suficientes.",
  },
  testSetNote:
    "El conjunto de test (separado en el módulo de partición) no participa aquí: se reserva para una evaluación final única después de elegir el grado, no para decidir qué grado usar.",

  complexityChartTitle: "Ajuste polinómico sobre entrenamiento y validación",
  complexityChartSummaryEmpty: "Sin muestras disponibles.",
  complexityChartSummaryNoModel: (train, validation, degree) =>
    `${train} muestras de entrenamiento, ${validation} de validación. No se dibuja curva: el ajuste de grado ${degree} no pudo calcularse.`,
  complexityChartSummaryWithModel: (train, validation, degree) =>
    `${train} muestras de entrenamiento, ${validation} de validación. Curva polinómica de grado ${degree} ajustada sobre el conjunto de entrenamiento.`,
  legendTrain: "Entrenamiento",
  legendValidation: "Validación",
  legendFit: (degree) => `Ajuste (grado ${degree})`,
  nonFiniteCurveMessage: (min, max) =>
    `El ajuste produjo valores no finitos en parte del dominio (${min} a ${max}): la curva no se dibuja.`,
};

const en: FundamentalsContent = {
  algorithmSummary: {
    what: "Introduces the tools used to tell whether a model works: data splitting, metrics, and controlling complexity.",
    useCase:
      "Distinguishing a model that generalizes from one that only looks good because it was evaluated with the wrong data or memorized the training set.",
  },
  coreIdeaLabel: "The core idea",
  coreIdeaBody: (
    <>
      A model isn’t evaluated by asking how much it remembers, but{" "}
      <strong>how well it responds to data it never saw</strong>. To check that, you need to split
      the data, pick an appropriate metric, and watch that complexity doesn’t turn learning into
      memorization.
    </>
  ),
  tourNavLabel: "Fundamentals tour",
  tourSteps: [
    { number: "01", title: "Split", text: "Train, choose, and evaluate with different data." },
    { number: "02", title: "Measure", text: "Read the hits and errors of a classification." },
    { number: "03", title: "Diagnose", text: "Recognize underfitting and overfitting." },
  ],
  section1Title: "Train, validation, and test",
  trainCard: { term: "Training (train)", body: "The model uses these examples to fit its parameters." },
  validationCard: { term: "Validation", body: "Lets you pick hyperparameters and complexity without looking at the final result." },
  testCard: { term: "Test", body: "Used exactly once, at the end, to estimate how the model will perform on new data." },
  dataLeakageCard: {
    term: "Data leakage",
    body: "Happens when information from validation or test influences training. The result looks better than it actually is.",
  },
  module1Note: {
    label: "In this demo",
    body: "Module 3 picks the polynomial degree by looking only at the validation error, never the test error.",
  },
  section2Title: "How to read a classification",
  accuracyCard: {
    term: "Accuracy",
    formula: "(TP+TN) / total",
    body: "Overall proportion of correct predictions. Can be misleading if one class is much more frequent.",
  },
  precisionCard: {
    term: "Precision",
    formula: "TP / (TP+FP)",
    body: "Of everything the model flagged as positive, what proportion actually was.",
  },
  recallCard: {
    term: "Recall",
    formula: "TP / (TP+FN)",
    body: "Of all the real positives, what proportion the model managed to find.",
  },
  f1Card: {
    term: "F1",
    formula: "2 × (precision × recall) / (precision + recall)",
    body: "Summarizes precision and recall into one value; it will be low if either one is low.",
  },
  undefinedNotZeroNote: {
    label: "Undefined, not zero",
    body: "With a zero denominator (e.g. the model never predicted the positive class), the metric is shown as “undefined,” never as 0% or NaN.",
  },
  section3Title: "Complexity and generalization",
  underfittingCard: {
    term: "Underfitting · too simple",
    body: "The model can't represent the pattern. It makes errors both in training and in validation.",
  },
  goodBalanceCard: {
    term: "Good balance",
    body: "Error is low and similar in training and validation: what was learned transfers to new data.",
  },
  overfittingCard: {
    term: "Overfitting · too complex",
    body: "The model memorizes details and noise. It performs very well while training but gets worse on validation data.",
  },
  singleSplitNote: {
    label: "One split doesn't tell the whole story",
    body: "The result can change depending on which samples land in each group. Cross-validation repeats this process over several splits to get a more stable estimate.",
  },
  scikitLearnLink: "scikit-learn — Cross-validation: evaluating estimator performance",
  deepLearningBookLink: "Goodfellow, Bengio, Courville — Deep Learning, ch. 5 (capacity, overfitting, and underfitting)",

  modulesNavLabel: "Interactive modules",
  moduleLabels: { split: "Split", metrics: "Metrics", complexity: "Complexity" },

  module1Eyebrow: "Split",
  module1Title: "Data splitting",
  module1Description:
    "Splits the dataset into three groups with different responsibilities. Test is reserved for the final evaluation and doesn't take part in any earlier decision.",
  configurationLabel: "Configuration",
  seedLabel: "Seed",
  seedDescription: "Seed for the deterministic generator and shuffle.",
  newSeedButton: "New seed",
  percentagesHeading: "Percentages (must add up to 100%)",
  trainPercentLabel: "Training %",
  validationPercentLabel: "Validation %",
  testPercentLabel: "Test %",
  resetSplitButton: "Reset to 70/15/15",
  splitErrorText: (sum) => `The current sum is ${sum}%. It must be exactly 100% to recalculate the split.`,
  roundingNote:
    "Counts are rounded to whole samples. Test receives the remainder so no sample is lost or appears twice.",
  datasetRegeneratedAnnouncement: "Dataset regenerated with a new seed.",
  splitRecalculatedAnnouncement: "Split recalculated.",
  splitResetAnnouncement: "Split reset to 70/15/15.",
  splitResultLabel: "Split result",
  sampleCountLabel: (count, seed) => `${count} synthetic samples · seed ${seed}`,
  trainLabel: "Training",
  validationLabel: "Validation",
  testLabel: "Test",

  module2Eyebrow: "Measure",
  module2Title: "Classification metrics",
  module2Description:
    "Change the matrix and see which question each metric answers. The imbalanced preset shows why high accuracy doesn't always mean the model is useful.",
  thresholdEyebrow: "Change the threshold",
  thresholdTitle: "ROC and precision-recall curves",

  module3Eyebrow: "Diagnose",
  module3Title: "Underfitting and overfitting",
  module3Description:
    "Increase the polynomial degree and compare training with validation. The goal isn't minimizing training error at any cost, but keeping a good result on unseen data.",

  splitTableCaption: "Table of synthetic dataset samples with the split (training, validation, or test) assigned to each one.",
  splitTableColumnHeaders: { index: "#", x: "x", y: "y", partition: "Split" },
  partitionLabels: { train: "Training", validation: "Validation", test: "Test" },

  confusionPresetLabel: "Matrix preset",
  invertPositiveClassLabel: "Invert positive class",
  matrixCaption:
    "Rows are the model's predictions and columns are the actual values. Diagonal cells are hits; the other two are errors.",
  predictedRealHeader: "Predicted ↓ / Actual →",
  positiveColumnHeader: "Positive",
  negativeColumnHeader: "Negative",
  predictedRowLabel: (positive) => `Predicted ${positive ? "positive" : "negative"}`,
  cellAriaLabel: (rowLabel, columnLabel, agreement) => `${rowLabel} · ${columnLabel} (${agreement})`,
  cells: {
    truePositive: { rowLabel: "Predicted: positive", columnLabel: "Actual: positive" },
    falsePositive: { rowLabel: "Predicted: positive", columnLabel: "Actual: negative" },
    falseNegative: { rowLabel: "Predicted: negative", columnLabel: "Actual: positive" },
    trueNegative: { rowLabel: "Predicted: negative", columnLabel: "Actual: negative" },
  },
  hitLabel: "hit",
  missLabel: "miss",
  howToReadLabel: "How to read it",
  howToReadBody: (
    <>
      <strong>TP and TN</strong> are hits. <strong>FP</strong> is a false alarm and{" "}
      <strong>FN</strong> is a positive the model missed.
    </>
  ),
  totalSamplesLabel: (total) => `Total: ${total} samples. Edit any count and see which metrics change.`,
  undoShortcutHelp: "Shortcut: Ctrl/Cmd+Z undoes the last confirmed edit (if focus isn't in a text field).",
  resetToPresetButton: "Reset to preset",
  csvFilename: (presetId, date) => `fundamentals-metrics-${presetId}-${date}.csv`,
  csvHeaders: ["metric", "value"],
  csvRowLabels: {
    truePositives: "true_positives",
    falsePositives: "false_positives",
    falseNegatives: "false_negatives",
    trueNegatives: "true_negatives",
  },
  undefinedValue: "undefined",
  metricsCalculatedTitle: "Metrics computed from the matrix",
  metricLabels: { accuracy: "Accuracy", precision: "Precision", recall: "Recall", f1: "F1", specificity: "Specificity" },
  metricUndefinedFor: {
    samples: "samples",
    positivePredictions: "positive predictions",
    realPositives: "real positives",
    precisionOrRecall: "defined precision or recall",
    realNegatives: "real negatives",
  },
  metricUndefinedDescription: (definedFor) => `Undefined: there are no ${definedFor} in this matrix.`,

  whatIsThresholdTitle: "What is the threshold?",
  whatIsThresholdBody:
    "It's the minimum score to predict “positive.” Lowering it surfaces more positives: recall goes up, but false alarms can increase too.",
  whatDoesEachCurveShowTitle: "What does each curve show?",
  whatDoesEachCurveShowBody:
    "ROC compares recall against false alarms. Precision-recall shows how much recall you get without losing precision and tends to be more informative with imbalanced classes.",
  rocSummary: (sampleCount, auc) => `ROC curve over ${sampleCount} synthetic samples derived from the current matrix. AUC = ${auc}.`,
  prSummary: (auc) => `Precision-recall curve over the same samples. Area under the curve (average precision) = ${auc}.`,
  areaUnderCurveTitle: "Area under the curve",
  aucRocLabel: "AUC-ROC",
  aucPrLabel: "AUC-PR (average precision)",
  aucUndefinedDescription: "Undefined: the matrix doesn't have both real positives and real negatives.",
  aucRocDescription: "1.0 is perfect separation; 0.5 is equivalent to random ranking.",
  aucPrDescription: "More sensitive than AUC-ROC when the positive class is the minority.",
  curvesNote: (sampleCount, tp, fp, fn, tn) =>
    `Note: the curves use ${sampleCount} reproducible synthetic scores derived from the preset (${tp} TP, ${fp} FP, ${fn} FN, and ${tn} TN). At a 0.5 threshold they reproduce the matrix shown above.`,
  rocChartTitle: "ROC curve (false positive rate vs. true positive rate)",
  rocXLabel: "False positive rate",
  rocYLabel: "True positive rate",
  prChartTitle: "Precision-recall curve",
  prXLabel: "Recall (PR curve)",
  prYLabel: "Precision (PR curve)",

  complexityLabel: "Complexity (polynomial degree)",
  complexityDescription: "Degree 1 draws a straight line. As the degree increases, the curve can fit more complex patterns — and noise too.",
  fitFailedMessage: (reason) => `The fit couldn't be computed: ${reason}`,
  fitFailureReasons: {
    tooFewPoints: (required, degree, count) =>
      `At least ${required} points are needed to fit a degree-${degree} polynomial; there are ${count}.`,
    nonFiniteCoordinates: "The dataset contains non-finite coordinates.",
    numericallyUnstable: "The system is numerically unstable for this degree; try a lower degree.",
  },
  errorVsValidationTitle: "Training vs. validation error",
  metricLabelsComplexity: {
    trainMse: "Training MSE",
    validationMse: "Validation MSE",
    trainR2: "Training R²",
    validationR2: "Validation R²",
  },
  diagnosisLabel: "Diagnosis",
  diagnosisLabels: {
    underfitting: "Underfitting",
    balanced: "Reasonable balance",
    overfitting: "Overfitting",
    undetermined: "Undetermined",
  },
  diagnosisDescriptions: {
    underfitting:
      "The model doesn't explain even half the variance of its own training data (training R² < 0.5): it's too simple for the pattern. Increase the degree.",
    balanced:
      "Training and validation error are similar: the model generalizes reasonably to data it didn't see while fitting.",
    overfitting:
      "The model fits training well but loses noticeable accuracy on validation: it memorized noise specific to the training set. Lower the degree.",
    undetermined: "Can't diagnose yet: missing a valid fit or enough data.",
  },
  testSetNote:
    "The test set (split off in the partitioning module) doesn't take part here: it's reserved for a single final evaluation after choosing the degree, not for deciding which degree to use.",

  complexityChartTitle: "Polynomial fit over training and validation",
  complexityChartSummaryEmpty: "No samples available.",
  complexityChartSummaryNoModel: (train, validation, degree) =>
    `${train} training samples, ${validation} validation samples. No curve drawn: the degree-${degree} fit couldn't be computed.`,
  complexityChartSummaryWithModel: (train, validation, degree) =>
    `${train} training samples, ${validation} validation samples. Degree-${degree} polynomial curve fitted on the training set.`,
  legendTrain: "Training",
  legendValidation: "Validation",
  legendFit: (degree) => `Fit (degree ${degree})`,
  nonFiniteCurveMessage: (min, max) =>
    `The fit produced non-finite values over part of the domain (${min} to ${max}): the curve isn't drawn.`,
};

const content: Record<Locale, FundamentalsContent> = { es, en };

export function getFundamentalsContent(locale: Locale): FundamentalsContent {
  return content[locale];
}
