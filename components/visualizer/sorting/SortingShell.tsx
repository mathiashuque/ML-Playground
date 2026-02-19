"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { SortRunState, SortStep } from "@/lib/sorting/types";
import { randomArray, clamp, mulberry32 } from "@/lib/sorting/utils";
import { BarsCanvas } from "./BarsCanvas";
import { SortingControls } from "./SortingControls";
import { SortingStats } from "./SortingStats";
import { getSortingAlgorithm } from "@/lib/sorting/algorithms";

function applyStep(state: SortRunState, step: SortStep): SortRunState {
  const next: SortRunState = {
    array: state.array.slice(),
    highlights: {
      compare: undefined,
      swap: undefined,
      sorted: new Set(state.highlights.sorted),
    },
    metrics: { ...state.metrics, steps: state.metrics.steps + 1 },
  };

  for (const action of step.actions) {
    switch (action.type) {
      case "compare":
        next.highlights.compare = [action.i, action.j];
        next.metrics.comparisons += 1;
        break;

      case "swap": {
        next.highlights.swap = [action.i, action.j];
        next.metrics.swaps += 1;
        const a = next.array;
        [a[action.i], a[action.j]] = [a[action.j], a[action.i]];
        break;
      }

      case "set":
        next.metrics.writes += 1;
        next.array[action.index] = action.value;
        break;

      case "markSorted":
        next.highlights.sorted.add(action.index);
        break;

      case "done":
        break;
    }
  }

  return next;
}

function makeArray(size: number, seed: number) {
  const rng = mulberry32(seed);
  return randomArray(size, 5, 100, rng);
}

function makeRunFromArray(arr: number[]): SortRunState {
  return {
    array: arr,
    highlights: { sorted: new Set() },
    metrics: { comparisons: 0, swaps: 0, writes: 0, steps: 0 },
  };
}

export function SortingShell({ algorithmKey }: { algorithmKey: string }) {
  const t = useTranslations("sorting");

  const INITIAL_SEED = 1337;

  const [size, setSize] = useState(40);
  const [seed, setSeed] = useState(INITIAL_SEED);
  const [speed, setSpeed] = useState(120); // ms
  const [isPlaying, setIsPlaying] = useState(false);

  const algorithm = useMemo(() => getSortingAlgorithm(algorithmKey), [algorithmKey]);

  const genRef = useRef<Generator<SortStep, void, void> | null>(null);
  const timerRef = useRef<number | null>(null);

  // store the "start of run" array so Reset can restart from the beginning
  const initialArrayRef = useRef<number[]>(makeArray(40, INITIAL_SEED));

  const [run, setRun] = useState<SortRunState>(() =>
    makeRunFromArray(initialArrayRef.current.slice()),
  );

  const stop = () => {
    setIsPlaying(false);
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const startNewRun = (arr: number[]) => {
    stop();
    initialArrayRef.current = arr.slice(); // keep for Reset
    setRun(makeRunFromArray(arr.slice()));
    genRef.current = algorithm.generate(arr.slice());
  };

  // (1) algorithm change -> restart current run from initial array
  useEffect(() => {
    startNewRun(initialArrayRef.current.slice());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [algorithmKey]);

  // (2) size or seed change -> create a new deterministic array & run
  useEffect(() => {
    const nextSize = clamp(size, 10, 120);
    const arr = makeArray(nextSize, seed);
    startNewRun(arr);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, seed]);

  const stepOnce = () => {
    const gen = genRef.current;
    if (!gen) return;

    const { value, done } = gen.next();

    if (value) setRun((prev) => applyStep(prev, value));
    if (done) stop();
  };

  const onShuffle = () => setSeed((s) => s + 1);

  const onReset = () => {
    // restart from initialArrayRef (the start-of-run array)
    startNewRun(initialArrayRef.current.slice());
  };

  const onStep = () => {
    stop();
    stepOnce();
  };

  const onPlayPause = () => setIsPlaying((p) => !p);

  // playback loop (uses speed, and DOES NOT recreate generator while sorting)
  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      return;
    }

    timerRef.current = window.setInterval(() => {
      stepOnce();
    }, speed);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, speed]);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xl font-mono text-slate-900 dark:text-slate-100">
            {t(`${algorithmKey}.title`)}
          </div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t(`${algorithmKey}.summary`)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr_280px] gap-4">
        <SortingControls
          size={size}
          setSize={setSize}
          speed={speed}
          setSpeed={setSpeed}
          isPlaying={isPlaying}
          onShuffle={onShuffle}
          onReset={onReset}
          onStep={onStep}
          onPlayPause={onPlayPause}
        />

        <BarsCanvas
          array={run.array}
          compare={run.highlights.compare}
          swap={run.highlights.swap}
          sorted={run.highlights.sorted}
        />

        <SortingStats metrics={run.metrics} />
      </div>
    </div>
  );
}
