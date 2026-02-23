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

  // optional graph-gen knobs (wire later if you want)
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
  const [nodeCount, setNodeCount] = useState(initialNodeCount);
  const [seed, setSeed] = useState(initialSeed);
  const [speed, setSpeed] = useState(initialSpeed);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDirected, setIsDirected] = useState(directed);

  const algorithm = useMemo(
    () => getGraphAlgorithm(algorithmKey),
    [algorithmKey],
  );

  const genRef = useRef<Generator<GraphStep, void, void> | null>(null);
  const timerRef = useRef<number | null>(null);

  const initialGraphRef = useRef(
    makeGraph(initialNodeCount, initialSeed, {
      edgeProbability,
      weighted,
      directed: isDirected,
    }),
  );

  const historyRef = useRef<GraphRunState[]>([
    makeRunFromGraph(initialGraphRef.current),
  ]);
  const cursorRef = useRef(0);

  const [run, setRun] = useState<GraphRunState>(() => historyRef.current[0]);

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

  // restart when algorithm changes (keep current initial graph)
  useEffect(() => {
    startNewRun(initialGraphRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [algorithmKey]);

  // nodeCount/seed => new deterministic graph
  useEffect(() => {
    const n = clamp(nodeCount, 5, 40);
    const g = makeGraph(n, seed, {
      edgeProbability,
      weighted,
      directed: isDirected,
    });
    startNewRun(g);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeCount, seed, edgeProbability, weighted, isDirected]);

  const stepForward = () => {
    const history = historyRef.current;
    const cursor = cursorRef.current;

    // if user stepped back, replay from history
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
    stop();
    setIsDirected(v);
  };
  const generate = () => setSeed((s) => s + 1);

  const reset = () => startNewRun(initialGraphRef.current);

  const step = () => {
    stop();
    stepForward();
  };

  const playPause = () => setIsPlaying((p) => !p);

  // Optional: clicking a node can set "current" (and stop autoplay)
  // You can evolve this later into "select start node" depending on algorithm.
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
