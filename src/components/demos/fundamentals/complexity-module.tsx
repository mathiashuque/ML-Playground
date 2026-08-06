"use client";

import { useMemo } from "react";
import { SliderControl } from "@/components/ui/slider-control";
import { MetricsPanel } from "@/components/ui/metrics-panel";
import type { FundamentalsSample } from "@/lib/ml/fundamentals-dataset";
import {
  diagnoseFit,
  fitPolynomial,
  polynomialMse,
  polynomialRSquared,
  type FitDiagnosis,
} from "@/lib/ml/polynomial-fit";
import { DEGREE_MAX, DEGREE_MIN } from "@/lib/params/fundamentals-params";
import { formatNumber } from "@/lib/ml/format";
import { ComplexityChart } from "./complexity-chart";

const DIAGNOSIS_LABEL: Record<FitDiagnosis, string> = {
  underfitting: "Underfitting",
  balanceado: "Balance razonable",
  overfitting: "Overfitting",
  indeterminado: "Indeterminado",
};

const DIAGNOSIS_DESCRIPTION: Record<FitDiagnosis, string> = {
  underfitting:
    "El modelo no explica ni la mitad de la varianza de sus propios datos de entrenamiento (R² de entrenamiento < 0.5): es demasiado simple para el patrón. Sube el grado.",
  balanceado:
    "El error de entrenamiento y de validación son similares: el modelo generaliza razonablemente a datos que no vio para ajustarse.",
  overfitting:
    "El modelo explica bien el entrenamiento pero pierde precisión notable en validación: memorizó ruido específico del conjunto de entrenamiento. Baja el grado.",
  indeterminado: "No se puede diagnosticar todavía: falta un ajuste válido o datos suficientes.",
};

interface ComplexityModuleProps {
  train: FundamentalsSample[];
  validation: FundamentalsSample[];
  degree: number;
  onDegreeChange: (degree: number) => void;
}

export function ComplexityModule({ train, validation, degree, onDegreeChange }: ComplexityModuleProps) {
  const fit = useMemo(() => fitPolynomial(train, degree), [train, degree]);

  const trainMse = fit.defined ? polynomialMse(train, fit.model) : NaN;
  const validationMse = fit.defined ? polynomialMse(validation, fit.model) : NaN;
  const trainR2 = fit.defined ? polynomialRSquared(train, fit.model) : NaN;
  const validationR2 = fit.defined ? polynomialRSquared(validation, fit.model) : NaN;
  const diagnosis = diagnoseFit(trainR2, validationR2);

  return (
    <div className="flex flex-col gap-4">
      <SliderControl
        label="Complejidad (grado del polinomio)"
        description="Grado 1 es una recta; grados altos pueden seguir cada fluctuación del ruido."
        value={degree}
        min={DEGREE_MIN}
        max={DEGREE_MAX}
        step={1}
        onChange={(value) => onDegreeChange(Math.round(value))}
      />

      <ComplexityChart train={train} validation={validation} model={fit.defined ? fit.model : null} degree={degree} />

      {!fit.defined && (
        <p role="status" className="border border-border bg-surface p-3 text-sm text-foreground">
          El ajuste no pudo calcularse: {fit.reason}
        </p>
      )}

      <MetricsPanel
        title="Error de entrenamiento vs. validación"
        metrics={[
          { label: "MSE entrenamiento", value: formatNumber(trainMse, 4) },
          { label: "MSE validación", value: formatNumber(validationMse, 4) },
          { label: "R² entrenamiento", value: formatNumber(trainR2, 3) },
          { label: "R² validación", value: formatNumber(validationR2, 3) },
        ]}
      />

      <p role="status" className="border border-border bg-surface-raised p-3 text-sm text-foreground">
        Diagnóstico: <strong>{DIAGNOSIS_LABEL[diagnosis]}</strong>.{" "}
        <span className="text-muted-foreground">{DIAGNOSIS_DESCRIPTION[diagnosis]}</span>
      </p>

      <p className="text-xs leading-relaxed text-muted-foreground">
        El conjunto de test (separado en el módulo de partición) no participa aquí: se reserva para una
        evaluación final única después de elegir el grado, no para decidir qué grado usar.
      </p>
    </div>
  );
}
