"use client";

import { getGraphAlgorithm } from "@/lib/graph/algorithms";
import {
  applyGraphStep,
  GraphRunState,
  GraphStep,
  makeGraph,
  makeRunFromGraph,
} from "@/lib/graph/run";
import { clamp } from "@/lib/sorting/utils";
import { useEffect, useMemo, useRef, useState } from "react";

type UseGraphRunArgs = {
  algorithmKey: string;
  initialNodeCount?: number;
  initialSeed?: number;
  initialSpeed?: number;

  // Optional graph-generation knobs
  edgeProbability?: number;
  weighted?: boolean;
  directed?: boolean;
};

export function useGraphRun({
  algorithmKey,
  initialNodeCount = 5,
  initialSeed = 1337,
  initialSpeed = 120,
  edgeProbability = 0.18,
  weighted = true,
  directed = false,
}: UseGraphRunArgs) {
  const [nodeCount, setNodeCountState] = useState(initialNodeCount);
  const [seed, setSeedState] = useState(initialSeed);
  const [speed, setSpeed] = useState(initialSpeed);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDirected, setIsDirected] = useState(directed);

  const algorithm = useMemo(
    () => getGraphAlgorithm(algorithmKey),
    [algorithmKey],
  );

  const genRef = useRef<Generator<GraphStep, void, void> | null>(null);
  const timerRef = useRef<number | null>(null);

  const [initialGraph] = useState(() =>
    makeGraph(initialNodeCount, initialSeed, {
      edgeProbability,
      weighted,
      directed,
    }),
  );
  const [initialRun] = useState(() => makeRunFromGraph(initialGraph));
  const initialGraphRef = useRef(initialGraph);
  const historyRef = useRef<GraphRunState[]>([initialRun]);
  const cursorRef = useRef(0);

  const [run, setRun] = useState<GraphRunState>(initialRun);

  const stop = () => {
    setIsPlaying(false);
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const startNewRun = (graph: GraphRunState["graph"]) => {
    stop();
    initialGraphRef.current = graph;

    const initial = makeRunFromGraph(graph);
    historyRef.current = [initial];
    cursorRef.current = 0;
    setRun(initial);

    genRef.current = algorithm.generate(graph);
  };

  const makeCurrentGraph = (
    nextNodeCount: number,
    nextSeed: number,
    nextDirected: boolean,
  ) =>
    makeGraph(clamp(nextNodeCount, 5, 40), nextSeed, {
      edgeProbability,
      weighted,
      directed: nextDirected,
    });

  const setNodeCount = (nextNodeCount: number) => {
    setNodeCountState(nextNodeCount);
    startNewRun(makeCurrentGraph(nextNodeCount, seed, isDirected));
  };

  const setSeed = (nextSeed: number) => {
    setSeedState(nextSeed);
    startNewRun(makeCurrentGraph(nodeCount, nextSeed, isDirected));
  };

  const stepForward = () => {
    const history = historyRef.current;
    const cursor = cursorRef.current;

    // if user stepped back, replay from history
    if (cursor < history.length - 1) {
      cursorRef.current = cursor + 1;
      setRun(history[cursor + 1]);
      return;
    }

    // Created on demand, so Play and Step work before any reset or new graph.
    genRef.current ??= algorithm.generate(initialGraphRef.current);

    const { value, done } = genRef.current.next();

    if (value) {
      const current = history[history.length - 1];
      const next = applyGraphStep(current, value);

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

  const setDirected = (v: boolean) => {
    setIsDirected(v);
    startNewRun(makeCurrentGraph(nodeCount, seed, v));
  };
  const generate = () => setSeed(seed + 1);

  const reset = () => startNewRun(initialGraphRef.current);

  const step = () => {
    stop();
    stepForward();
  };

  const playPause = () => setIsPlaying((p) => !p);

  // Optional: clicking a node can set "current" (and stop autoplay)
  const onNodeClick = (id: string) => {
    stop();

    const history = historyRef.current;
    const current = history[cursorRef.current];

    // Push a synthetic step so it participates in history/stepBack.
    const synthetic: GraphStep = {
      actions: [{ type: "setCurrent", id }],
      meta: { line: current.activeLine, current: id },
    };

    const next = applyGraphStep(current, synthetic);
    historyRef.current = [...history.slice(0, cursorRef.current + 1), next];
    cursorRef.current = historyRef.current.length - 1;
    setRun(next);
  };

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
    nodeCount,
    seed,
    speed,
    isPlaying,
    isDirected,

    // setters
    setNodeCount,
    setSeed,
    setSpeed,
    setIsDirected: setDirected,

    // actions
    generate,
    reset,
    step,
    stepBack,
    playPause,

    // interactions
    onNodeClick,

    // optional external stop
    stop,
  };
}
