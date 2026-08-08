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
import type { Locale } from "@/i18n/config";
import { ComplexityChart } from "./complexity-chart";
import { getFundamentalsContent } from "./content";

function diagnosisLabel(diagnosis: FitDiagnosis, content: ReturnType<typeof getFundamentalsContent>): string {
  const labels: Record<FitDiagnosis, string> = {
    underfitting: content.diagnosisLabels.underfitting,
    balanceado: content.diagnosisLabels.balanced,
    overfitting: content.diagnosisLabels.overfitting,
    indeterminado: content.diagnosisLabels.undetermined,
  };
  return labels[diagnosis];
}

function diagnosisDescription(diagnosis: FitDiagnosis, content: ReturnType<typeof getFundamentalsContent>): string {
  const descriptions: Record<FitDiagnosis, string> = {
    underfitting: content.diagnosisDescriptions.underfitting,
    balanceado: content.diagnosisDescriptions.balanced,
    overfitting: content.diagnosisDescriptions.overfitting,
    indeterminado: content.diagnosisDescriptions.undetermined,
  };
  return descriptions[diagnosis];
}

interface ComplexityModuleProps {
  train: FundamentalsSample[];
  validation: FundamentalsSample[];
  degree: number;
  onDegreeChange: (degree: number) => void;
  lang: Locale;
}

export function ComplexityModule({ train, validation, degree, onDegreeChange, lang }: ComplexityModuleProps) {
  const content = getFundamentalsContent(lang);
  const fit = useMemo(() => fitPolynomial(train, degree), [train, degree]);

  const trainMse = fit.defined ? polynomialMse(train, fit.model) : NaN;
  const validationMse = fit.defined ? polynomialMse(validation, fit.model) : NaN;
  const trainR2 = fit.defined ? polynomialRSquared(train, fit.model) : NaN;
  const validationR2 = fit.defined ? polynomialRSquared(validation, fit.model) : NaN;
  const diagnosis = diagnoseFit(trainR2, validationR2);

  const fitReasonText = !fit.defined
    ? fit.reason === "too-few-points"
      ? content.fitFailureReasons.tooFewPoints(fit.requiredPoints, fit.degree, fit.pointCount)
      : fit.reason === "non-finite-coordinates"
        ? content.fitFailureReasons.nonFiniteCoordinates
        : content.fitFailureReasons.numericallyUnstable
    : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-sm border border-border bg-background p-4">
        <SliderControl
          label={content.complexityLabel}
          description={content.complexityDescription}
          value={degree}
          min={DEGREE_MIN}
          max={DEGREE_MAX}
          step={1}
          onChange={(value) => onDegreeChange(Math.round(value))}
        />
      </div>

      <ComplexityChart train={train} validation={validation} model={fit.defined ? fit.model : null} degree={degree} lang={lang} />

      {!fit.defined && fitReasonText && (
        <p role="status" className="border border-border bg-surface p-3 text-sm text-foreground">
          {content.fitFailedMessage(fitReasonText)}
        </p>
      )}

      <MetricsPanel
        title={content.errorVsValidationTitle}
        metrics={[
          { label: content.metricLabelsComplexity.trainMse, value: formatNumber(trainMse, 4) },
          { label: content.metricLabelsComplexity.validationMse, value: formatNumber(validationMse, 4) },
          { label: content.metricLabelsComplexity.trainR2, value: formatNumber(trainR2, 3) },
          { label: content.metricLabelsComplexity.validationR2, value: formatNumber(validationR2, 3) },
        ]}
      />

      <div role="status" className="border-l-2 border-accent bg-background p-4 text-sm text-foreground">
        <p className="font-mono text-[11px] font-semibold tracking-wide text-accent uppercase">{content.diagnosisLabel}</p>
        <p className="mt-1 font-semibold">{diagnosisLabel(diagnosis, content)}</p>
        <p className="mt-1 leading-relaxed text-muted-foreground">{diagnosisDescription(diagnosis, content)}</p>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">{content.testSetNote}</p>
    </div>
  );
}
