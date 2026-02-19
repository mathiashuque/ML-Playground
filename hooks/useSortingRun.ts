"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { SortRunState, SortStep } from "@/lib/sorting/types";
import { clamp } from "@/lib/sorting/utils";
import { getSortingAlgorithm } from "@/lib/sorting/algorithms";
import { applyStep, makeArray, makeRunFromArray } from "@/lib/sorting/run";

type UseSortingRunArgs = {
  algorithmKey: string;
  initialSize?: number;
  initialSeed?: number;
  initialSpeed?: number;
};

export function useSortingRun({
  algorithmKey,
  initialSize = 40,
  initialSeed = 1337,
  initialSpeed = 120,
}: UseSortingRunArgs) {
  const [size, setSize] = useState(initialSize);
  const [seed, setSeed] = useState(initialSeed);
  const [speed, setSpeed] = useState(initialSpeed);
  const [isPlaying, setIsPlaying] = useState(false);

  const algorithm = useMemo(
    () => getSortingAlgorithm(algorithmKey),
    [algorithmKey],
  );

  const genRef = useRef<Generator<SortStep, void, void> | null>(null);
  const timerRef = useRef<number | null>(null);

  const initialArrayRef = useRef<number[]>(makeArray(initialSize, initialSeed));

  const historyRef = useRef<SortRunState[]>([
    makeRunFromArray(initialArrayRef.current.slice()),
  ]);
  const cursorRef = useRef(0);

  const [run, setRun] = useState<SortRunState>(() => historyRef.current[0]);

  const stop = () => {
    setIsPlaying(false);
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const startNewRun = (arr: number[]) => {
    stop();
    initialArrayRef.current = arr.slice();

    const initial = makeRunFromArray(arr.slice());
    historyRef.current = [initial];
    cursorRef.current = 0;
    setRun(initial);

    genRef.current = algorithm.generate(arr.slice());
  };

  // restart when algorithm changes (keep current initial array)
  useEffect(() => {
    startNewRun(initialArrayRef.current.slice());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [algorithmKey]);

  // size/seed => new deterministic array
  useEffect(() => {
    const nextSize = clamp(size, 10, 120);
    const arr = makeArray(nextSize, seed);
    startNewRun(arr);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, seed]);

  const stepForward = () => {
    const history = historyRef.current;
    const cursor = cursorRef.current;

    if (cursor < history.length - 1) {
      cursorRef.current = cursor + 1;
      setRun(history[cursor + 1]);
      return;
    }

    const gen = genRef.current;
    if (!gen) return;

    const { value, done } = gen.next();

    if (value) {
      const current = history[history.length - 1];
      const next = applyStep(current, value);

      historyRef.current = [...history, next];
      cursorRef.current = historyRef.current.length - 1;
      setRun(next);
    }

    if (done) stop();
  };

  const stepBack = () => {
    stop();
    const cursor = cursorRef.current;
    if (cursor <= 0) return;

    cursorRef.current = cursor - 1;
    setRun(historyRef.current[cursor - 1]);
  };

  const shuffle = () => setSeed((s) => s + 1);

  const reset = () => startNewRun(initialArrayRef.current.slice());

  const step = () => {
    stop();
    stepForward();
  };

  const playPause = () => setIsPlaying((p) => !p);

  // playback loop
  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      return;
    }

    timerRef.current = window.setInterval(() => {
      stepForward();
    }, speed);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, speed]);

  return {
    // state
    run,
    size,
    seed,
    speed,
    isPlaying,

    // setters
    setSize,
    setSeed,
    setSpeed,

    // actions
    shuffle,
    reset,
    step,
    stepBack,
    playPause,

    // optional: if you want external UI to stop playback
    stop,
  };
}
