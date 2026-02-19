export type SortAction =
  | { type: "compare"; i: number; j: number }
  | { type: "swap"; i: number; j: number }
  | { type: "set"; index: number; value: number } // useful for merge sort later
  | { type: "markSorted"; index: number }
  | { type: "done" };

export type SortStep = {
  actions: SortAction[];
  meta?: {
    line?: string;
  };
};

export type SortMetrics = {
  comparisons: number;
  swaps: number;
  writes: number;
  steps: number;
};

export type SortRunState = {
  array: number[];
  highlights: {
    compare?: [number, number];
    swap?: [number, number];
    sorted: Set<number>;
  };
  metrics: {
    comparisons: number;
    swaps: number;
    writes: number;
    steps: number;
  };
  activeLine?: string; // ✅ add this
};

export type SortAlgorithm = {
  key: string; // e.g. "bubble"
  // Generates steps without mutating UI directly:
  generate: (input: number[]) => Generator<SortStep, void, void>;
};
