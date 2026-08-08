"use client";

import { useMemo, useState, type ReactNode } from "react";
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

function ModuleHeader({
  number,
  title,
  eyebrow,
  children,
}: {
  number: string;
  title: string;
  eyebrow: string;
  children: ReactNode;
}) {
  return (
    <header className="grid gap-4 border-b border-border bg-background p-5 sm:grid-cols-[3rem_1fr] sm:p-6">
      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-accent font-mono text-xs font-semibold text-accent">
        {number}
      </span>
      <div>
        <p className="font-mono text-[11px] font-semibold tracking-wide text-accent uppercase">{eyebrow}</p>
        <h3 className="mt-1 text-xl font-semibold tracking-tight text-foreground">{title}</h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">{children}</p>
      </div>
    </header>
  );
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

  function applyParamChange(patch: Partial<FundamentalsParams>, message?: string) {
    const next = { ...params, ...patch };
    setParams(next);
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

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Módulos interactivos" className="grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-3">
        {[
          ["#fundamentos-particion", "01", "Partición"],
          ["#fundamentos-metricas", "02", "Métricas"],
          ["#fundamentos-complejidad", "03", "Complejidad"],
        ].map(([href, number, label]) => (
          <a key={href} href={href} className="flex items-center gap-3 bg-surface px-4 py-3 text-sm text-foreground hover:text-accent">
            <span className="font-mono text-xs font-semibold text-accent">{number}</span>
            {label}
          </a>
        ))}
      </nav>

      <section id="fundamentos-particion" aria-labelledby="fundamentals-module-1" className="scroll-mt-24 overflow-hidden rounded-sm border border-border bg-surface">
        <div id="fundamentals-module-1">
          <ModuleHeader number="01" eyebrow="Separar" title="Partición de datos">
            Divide el dataset en tres grupos con responsabilidades distintas. El test queda reservado para
            la evaluación final y no participa en ninguna decisión previa.
          </ModuleHeader>
        </div>

        <div className="grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-[280px_1fr]">
          <aside className="flex flex-col gap-4 rounded-sm border border-border bg-background p-4">
            <p className="font-mono text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Configuración
            </p>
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
              Los recuentos se redondean a muestras completas. Test recibe el resto para que ninguna muestra
              se pierda o aparezca dos veces.
            </p>
          </aside>

          <div className="flex flex-col gap-3">
            <div>
              <p className="font-mono text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Resultado de la partición
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {dataset.samples.length} muestras sintéticas · seed {params.seed}
              </p>
            </div>
            <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-sm border border-border bg-border text-sm">
              <div>
                <div className="h-full bg-background p-4">
                  <dt className="text-xs text-muted-foreground">Entrenamiento</dt>
                  <dd className="mt-1 font-mono text-2xl font-semibold text-foreground">{dataset.split.train.length}</dd>
                </div>
              </div>
              <div>
                <div className="h-full bg-background p-4">
                  <dt className="text-xs text-muted-foreground">Validación</dt>
                  <dd className="mt-1 font-mono text-2xl font-semibold text-foreground">{dataset.split.validation.length}</dd>
                </div>
              </div>
              <div>
                <div className="h-full bg-background p-4">
                  <dt className="text-xs text-muted-foreground">Test</dt>
                  <dd className="mt-1 font-mono text-2xl font-semibold text-foreground">{dataset.split.test.length}</dd>
                </div>
              </div>
            </dl>
            <SplitTable train={dataset.split.train} validation={dataset.split.validation} test={dataset.split.test} />
          </div>
        </div>
      </section>

      <section id="fundamentos-metricas" aria-labelledby="fundamentals-module-2" className="scroll-mt-24 overflow-hidden rounded-sm border border-border bg-surface">
        <div id="fundamentals-module-2">
          <ModuleHeader number="02" eyebrow="Medir" title="Métricas de clasificación">
            Cambia la matriz y observa qué pregunta responde cada métrica. El preset desbalanceado demuestra
            por qué una accuracy alta no siempre significa que el modelo sea útil.
          </ModuleHeader>
        </div>
        <div className="p-5 sm:p-6">
          <ConfusionMatrixModule
            presetId={params.confusionPreset}
            positiveInverted={params.positiveInverted}
            onPresetChange={(id) => applyParamChange({ confusionPreset: id })}
            onPositiveInvertedChange={(inverted) => applyParamChange({ positiveInverted: inverted })}
          />

          <div className="mt-8 border-t border-border pt-8">
            <p className="font-mono text-[11px] font-semibold tracking-wide text-accent uppercase">Cambiar el umbral</p>
            <h4 className="mt-1 text-lg font-semibold text-foreground">Curvas ROC y precisión-recall</h4>
            <RocPrModule presetId={params.confusionPreset} positiveInverted={params.positiveInverted} seed={params.seed} />
          </div>
        </div>
      </section>

      <section id="fundamentos-complejidad" aria-labelledby="fundamentals-module-3" className="scroll-mt-24 overflow-hidden rounded-sm border border-border bg-surface">
        <div id="fundamentals-module-3">
          <ModuleHeader number="03" eyebrow="Diagnosticar" title="Underfitting y overfitting">
            Aumenta el grado del polinomio y compara entrenamiento con validación. La meta no es minimizar el
            error de entrenamiento a cualquier precio, sino conservar un buen resultado con datos no vistos.
          </ModuleHeader>
        </div>
        <div className="p-5 sm:p-6">
          <ComplexityModule
            train={trainPoints}
            validation={validationPoints}
            degree={params.degree}
            onDegreeChange={handleDegreeChange}
          />
        </div>
      </section>

      <div className="flex flex-col gap-2 border-t border-border pt-6">
        <p aria-live="polite" className="text-xs text-muted-foreground">
          {announcement}
        </p>
      </div>
    </div>
  );
}
