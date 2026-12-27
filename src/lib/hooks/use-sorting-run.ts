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
  initialSize = 15,
  initialSeed = 1337,
  initialSpeed = 120,
}: UseSortingRunArgs) {
  const [size, setSizeState] = useState(initialSize);
  const [seed, setSeedState] = useState(initialSeed);
  const [speed, setSpeed] = useState(initialSpeed);
  const [isPlaying, setIsPlaying] = useState(false);

  const algorithm = useMemo(
    () => getSortingAlgorithm(algorithmKey),
    [algorithmKey],
  );

  const genRef = useRef<Generator<SortStep, void, void> | null>(null);
  const timerRef = useRef<number | null>(null);

  const [initialArray] = useState(() => makeArray(initialSize, initialSeed));
  const [initialRun] = useState(() =>
    makeRunFromArray(initialArray.slice()),
  );
  const initialArrayRef = useRef<number[]>(initialArray);
  const historyRef = useRef<SortRunState[]>([initialRun]);
  const cursorRef = useRef(0);

  const [run, setRun] = useState<SortRunState>(initialRun);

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

  const setSize = (nextSize: number) => {
    setSizeState(nextSize);
    startNewRun(makeArray(clamp(nextSize, 10, 120), seed));
  };

  const setSeed = (nextSeed: number) => {
    setSeedState(nextSeed);
    startNewRun(makeArray(clamp(size, 10, 120), nextSeed));
  };

  const stepForward = () => {
    const history = historyRef.current;
    const cursor = cursorRef.current;

    if (cursor < history.length - 1) {
      cursorRef.current = cursor + 1;
      setRun(history[cursor + 1]);
      return;
    }

    // Created on demand, so Play and Step work before any reset or shuffle.
    genRef.current ??= algorithm.generate(initialArrayRef.current.slice());

    const { value, done } = genRef.current.next();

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

  const shuffle = () => setSeed(seed + 1);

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

    // Allows external UI to stop playback
    stop,
  };
}
