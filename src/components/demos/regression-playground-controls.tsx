"use client";

import { useState } from "react";
import { SliderControl } from "@/components/ui/slider-control";
import { NumberField } from "@/components/ui/number-field";
import {
  DEFAULT_LEARNING_RATE,
  DEFAULT_SEED,
  LEARNING_RATE_MAX,
  LEARNING_RATE_MIN,
  SEED_MAX,
  SEED_MIN,
  serializePlaygroundParams,
} from "@/lib/playground-params";

interface RegressionPlaygroundControlsProps {
  initialSeed: number;
  initialLearningRate: number;
}

/**
 * Demonstrates reproducible-URL state: the page reads `seed` and
 * `learningRate` from `searchParams` on the server and passes them down as
 * initial values here, so there is no hydration mismatch. From then on,
 * changes are written back with `history.replaceState` (reading the current
 * query via `window.location.search` inside the handler, per Next.js
 * guidance) instead of `router.replace`, avoiding extra navigations or
 * re-renders of the route while the URL stays the shareable source of truth.
 */
export function RegressionPlaygroundControls({
  initialSeed,
  initialLearningRate,
}: RegressionPlaygroundControlsProps) {
  const [seed, setSeed] = useState(initialSeed);
  const [learningRate, setLearningRate] = useState(initialLearningRate);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  function updateUrl(next: { seed?: number; learningRate?: number }) {
    const query = serializePlaygroundParams(
      new URLSearchParams(window.location.search),
      next,
    );
    window.history.replaceState(null, "", query);
  }

  function handleSeedChange(value: number) {
    setSeed(value);
    updateUrl({ seed: value });
  }

  function handleLearningRateChange(value: number) {
    setLearningRate(value);
    updateUrl({ learningRate: value });
  }

  function handleReset() {
    setSeed(DEFAULT_SEED);
    setLearningRate(DEFAULT_LEARNING_RATE);
    updateUrl({ seed: DEFAULT_SEED, learningRate: DEFAULT_LEARNING_RATE });
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyStatus("Enlace copiado al portapapeles.");
    } catch {
      setCopyStatus("No se pudo copiar el enlace. Cópialo manualmente desde la barra de direcciones.");
    }
  }

  return (
    <div className="flex flex-col gap-6 border border-border bg-surface p-5">
      <div>
        <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
          Parámetros reproducibles
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Estos dos controles sincronizan su valor con la URL (<code>?seed=</code> y{" "}
          <code>?learningRate=</code>). Recarga la página o comparte el enlace para
          comprobarlo.
        </p>
      </div>

      <NumberField
        label="Seed"
        description="Semilla usada para generar el dataset de ejemplo."
        value={seed}
        min={SEED_MIN}
        max={SEED_MAX}
        step={1}
        onChange={handleSeedChange}
      />

      <SliderControl
        label="Learning rate"
        description="Tasa de aprendizaje que usaría el descenso de gradiente."
        value={learningRate}
        min={LEARNING_RATE_MIN}
        max={LEARNING_RATE_MAX}
        step={0.001}
        formatValue={(value) => value.toFixed(3)}
        onChange={handleLearningRateChange}
      />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleReset}
          className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent"
        >
          Restablecer valores
        </button>
        <button
          type="button"
          onClick={handleCopyLink}
          className="border border-accent bg-accent px-3 py-1.5 text-sm text-accent-foreground"
        >
          Copiar enlace compartible
        </button>
      </div>

      <p aria-live="polite" className="text-xs text-muted-foreground">
        {copyStatus}
      </p>
    </div>
  );
}
