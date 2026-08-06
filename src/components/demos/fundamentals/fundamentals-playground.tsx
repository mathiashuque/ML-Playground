"use client";

import { useMemo, useState } from "react";
import { NumberField } from "@/components/ui/number-field";
import { buildFundamentalsDataset, type FundamentalsDataset } from "@/lib/ml/fundamentals-dataset";
import {
  DEFAULT_TEST_PERCENT,
  DEFAULT_TRAIN_PERCENT,
  DEFAULT_VALIDATION_PERCENT,
  SEED_MAX,
  SEED_MIN,
  SPLIT_PERCENT_MAX,
  SPLIT_PERCENT_MIN,
  serializeFundamentalsParams,
  splitPercentagesSumTo100,
  type FundamentalsParams,
} from "@/lib/params/fundamentals-params";
import { clamp } from "@/lib/strict-number";
import { SplitTable } from "./split-table";
import { ConfusionMatrixModule } from "./confusion-matrix-module";
import { RocPrModule } from "./roc-pr-module";
import { ComplexityModule } from "./complexity-module";

interface FundamentalsPlaygroundProps {
  initialParams: FundamentalsParams;
  initialDataset: FundamentalsDataset;
}

export function FundamentalsPlayground({ initialParams, initialDataset }: FundamentalsPlaygroundProps) {
  const [params, setParams] = useState(initialParams);
  const [dataset, setDataset] = useState<FundamentalsDataset>(initialDataset);
  const [splitDraft, setSplitDraft] = useState({
    train: initialParams.trainPercent,
    validation: initialParams.validationPercent,
    test: initialParams.testPercent,
  });
  const [announcement, setAnnouncement] = useState("");

  const splitSum = splitDraft.train + splitDraft.validation + splitDraft.test;
  const splitValid = splitSum === 100;

  function updateUrl(next: Partial<FundamentalsParams>) {
    const query = serializeFundamentalsParams(new URLSearchParams(window.location.search), next);
    window.history.replaceState(null, "", query);
  }

  function applyParamChange(patch: Partial<FundamentalsParams>, message?: string) {
    const next = { ...params, ...patch };
    setParams(next);
    updateUrl(patch);
    setDataset(buildFundamentalsDataset(next));
    if (message) setAnnouncement(message);
  }

  function handleSeedChange(seed: number) {
    applyParamChange({ seed }, "Dataset regenerado con una nueva semilla.");
  }

  function handleNewSeed() {
    const nextSeed = Math.floor(Math.random() * (SEED_MAX - SEED_MIN + 1)) + SEED_MIN;
    handleSeedChange(nextSeed);
  }

  function handleSplitFieldChange(field: "train" | "validation" | "test", value: number) {
    const rounded = Math.round(clamp(value, SPLIT_PERCENT_MIN, SPLIT_PERCENT_MAX));
    const nextDraft = { ...splitDraft, [field]: rounded };
    setSplitDraft(nextDraft);

    if (splitPercentagesSumTo100({ trainPercent: nextDraft.train, validationPercent: nextDraft.validation, testPercent: nextDraft.test })) {
      applyParamChange(
        {
          trainPercent: nextDraft.train,
          validationPercent: nextDraft.validation,
          testPercent: nextDraft.test,
        },
        "Partición recalculada.",
      );
    }
  }

  function handleResetSplit() {
    const defaults = {
      train: DEFAULT_TRAIN_PERCENT,
      validation: DEFAULT_VALIDATION_PERCENT,
      test: DEFAULT_TEST_PERCENT,
    };
    setSplitDraft(defaults);
    applyParamChange(
      {
        trainPercent: defaults.train,
        validationPercent: defaults.validation,
        testPercent: defaults.test,
      },
      "Partición restablecida a 70/15/15.",
    );
  }

  function handleDegreeChange(degree: number) {
    applyParamChange({ degree });
  }

  const trainPoints = useMemo(() => dataset.split.train, [dataset]);
  const validationPoints = useMemo(() => dataset.split.validation, [dataset]);

  const splitErrorText = splitValid
    ? undefined
    : `La suma actual es ${splitSum}%. Debe ser exactamente 100% para recalcular la partición.`;

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setAnnouncement("Enlace copiado al portapapeles.");
    } catch {
      setAnnouncement("No se pudo copiar el enlace. Cópialo manualmente desde la barra de direcciones.");
    }
  }

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="fundamentals-module-1">
        <h3 id="fundamentals-module-1" className="mb-1 text-lg font-semibold text-foreground">
          Módulo 1 · Partición de datos
        </h3>
        <p className="mb-4 max-w-prose text-sm leading-relaxed text-muted-foreground">
          Un dataset sintético determinista ({dataset.samples.length} muestras, semilla {params.seed}) se
          mezcla de forma reproducible y se divide en entrenamiento, validación y test. El{" "}
          <strong>test nunca debe influir en la elección de modelo o hiperparámetros</strong> (eso incluye el
          grado del módulo 3): si se usa para decidir, deja de medir generalización real y se convierte en
          una segunda validación disfrazada.
        </p>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
          <div className="flex flex-col gap-4">
            <NumberField
              label="Seed"
              description="Semilla del generador determinista y de la mezcla."
              value={params.seed}
              min={SEED_MIN}
              max={SEED_MAX}
              step={1}
              onChange={(value) => handleSeedChange(clamp(Math.round(value), SEED_MIN, SEED_MAX))}
            />
            <button
              type="button"
              onClick={handleNewSeed}
              className="self-start border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent"
            >
              Nueva seed
            </button>

            <div className="border-t border-border pt-4">
              <h4 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
                Porcentajes (deben sumar 100%)
              </h4>
              <div className="flex flex-col gap-3">
                <NumberField
                  label="Entrenamiento %"
                  value={splitDraft.train}
                  min={SPLIT_PERCENT_MIN}
                  max={SPLIT_PERCENT_MAX}
                  step={1}
                  onChange={(value) => handleSplitFieldChange("train", value)}
                  errorText={splitErrorText}
                />
                <NumberField
                  label="Validación %"
                  value={splitDraft.validation}
                  min={SPLIT_PERCENT_MIN}
                  max={SPLIT_PERCENT_MAX}
                  step={1}
                  onChange={(value) => handleSplitFieldChange("validation", value)}
                  errorText={splitErrorText}
                />
                <NumberField
                  label="Test %"
                  value={splitDraft.test}
                  min={SPLIT_PERCENT_MIN}
                  max={SPLIT_PERCENT_MAX}
                  step={1}
                  onChange={(value) => handleSplitFieldChange("test", value)}
                  errorText={splitErrorText}
                />
              </div>
              <button
                type="button"
                onClick={handleResetSplit}
                className="mt-3 border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent"
              >
                Restablecer 70/15/15
              </button>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              Política de redondeo: entrenamiento y validación se redondean al entero más cercano; test recibe
              siempre el resto, así ningún dato se pierde ni se duplica entre particiones.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <dl className="grid grid-cols-3 gap-4 border border-border bg-surface p-4 text-sm">
              <div>
                <dt className="text-muted-foreground">Entrenamiento</dt>
                <dd className="font-mono text-xl text-foreground">{dataset.split.train.length}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Validación</dt>
                <dd className="font-mono text-xl text-foreground">{dataset.split.validation.length}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Test</dt>
                <dd className="font-mono text-xl text-foreground">{dataset.split.test.length}</dd>
              </div>
            </dl>
            <SplitTable train={dataset.split.train} validation={dataset.split.validation} test={dataset.split.test} />
          </div>
        </div>
      </section>

      <section aria-labelledby="fundamentals-module-2" className="border-t border-border pt-8">
        <h3 id="fundamentals-module-2" className="mb-1 text-lg font-semibold text-foreground">
          Módulo 2 · Métricas de clasificación
        </h3>
        <p className="mb-4 max-w-prose text-sm leading-relaxed text-muted-foreground">
          Edita la matriz de confusión o carga el preset desbalanceado para ver cómo una accuracy alta puede
          esconder un recall pésimo en la clase minoritaria.
        </p>
        <ConfusionMatrixModule
          presetId={params.confusionPreset}
          positiveInverted={params.positiveInverted}
          onPresetChange={(id) => applyParamChange({ confusionPreset: id })}
          onPositiveInvertedChange={(inverted) => applyParamChange({ positiveInverted: inverted })}
        />

        <div className="mt-8 border-t border-border pt-6">
          <h4 className="mb-1 text-base font-semibold text-foreground">Curvas ROC y precisión-recall</h4>
          <RocPrModule presetId={params.confusionPreset} positiveInverted={params.positiveInverted} seed={params.seed} />
        </div>
      </section>

      <section aria-labelledby="fundamentals-module-3" className="border-t border-border pt-8">
        <h3 id="fundamentals-module-3" className="mb-1 text-lg font-semibold text-foreground">
          Módulo 3 · Underfitting y overfitting
        </h3>
        <p className="mb-4 max-w-prose text-sm leading-relaxed text-muted-foreground">
          El mismo dataset y partición del módulo 1 alimenta un ajuste polinómico: el entrenamiento usa solo
          la partición de entrenamiento, el error de validación usa solo la partición de validación.
        </p>
        <ComplexityModule
          train={trainPoints}
          validation={validationPoints}
          degree={params.degree}
          onDegreeChange={handleDegreeChange}
        />
      </section>

      <div className="flex flex-col gap-2 border-t border-border pt-6">
        <button
          type="button"
          onClick={handleCopyLink}
          className="self-start border border-accent bg-accent px-3 py-1.5 text-sm text-accent-foreground"
        >
          Copiar enlace compartible
        </button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          El enlace reproduce la semilla, la partición, el preset de matriz (y si la clase positiva está
          invertida) y el grado del ajuste. Las celdas de la matriz editadas a mano son solo de esta sesión y
          no se incluyen en el enlace.
        </p>
        <p aria-live="polite" className="text-xs text-muted-foreground">
          {announcement}
        </p>
      </div>
    </div>
  );
}
