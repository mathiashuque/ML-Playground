import type { SortRunState, SortStep } from "@/lib/sorting/types";
import { randomArray, mulberry32 } from "@/lib/sorting/utils";

export function applyStep(state: SortRunState, step: SortStep): SortRunState {
  const next: SortRunState = {
    array: state.array.slice(),
    highlights: {
      compare: undefined,
      swap: undefined,
      cursor: undefined,
      sorted: new Set(state.highlights.sorted),
    },
    metrics: { ...state.metrics, steps: state.metrics.steps + 1 },
    activeLine: step.meta?.line ?? state.activeLine,
  };

  // ✅ Set cursor highlight for "movement" steps (and optionally compare steps too)
  const mi = step.meta?.i;
  const mj = step.meta?.j;

  if (mi != null && mj != null) {
    // Show cursor when we're traversing pairs (bubble.inner), and also during compare/swap
    if (
      step.meta?.line === "bubble.inner" ||
      step.meta?.line === "bubble.compare" ||
      step.meta?.line === "bubble.swap"
    ) {
      next.highlights.cursor = [mi, mj];
    }
  }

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

      case "done": {
        next.highlights.compare = undefined;
        next.highlights.swap = undefined;
        next.highlights.sorted = new Set(
          Array.from({ length: next.array.length }, (_, i) => i),
        );
        break;
      }
    }
  }

  return next;
}

export function makeArray(size: number, seed: number) {
  const rng = mulberry32(seed);
  return randomArray(size, 5, 100, rng);
}

export function makeRunFromArray(arr: number[]): SortRunState {
  return {
    array: arr,
    highlights: {
      compare: undefined,
      swap: undefined,
      cursor: undefined,
      sorted: new Set(),
    },
    metrics: { comparisons: 0, swaps: 0, writes: 0, steps: 0 },
    activeLine: undefined,
  };
}
