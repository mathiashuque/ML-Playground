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

  const mCursor = step.meta?.cursorIndex;
  const mi = step.meta?.i;
  const mj = step.meta?.j;

  next.highlights.pointers =
    mi != null || mj != null ? { i: mi, j: mj } : undefined;

  if (mCursor != null) next.highlights.cursor = mCursor;
  else if (mj != null) next.highlights.cursor = mj;
  else if (mi != null) next.highlights.cursor = mi;
  else next.highlights.cursor = undefined;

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

      case "write":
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

  return {
    ...next,
    activeLine: step.meta?.line ?? next.activeLine,
    meta: step.meta, // ✅ store meta for UI interpolation
  };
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
      pointers: undefined,
      sorted: new Set(),
    },
    metrics: { comparisons: 0, swaps: 0, writes: 0, steps: 0 },
    activeLine: undefined,
  };
}
