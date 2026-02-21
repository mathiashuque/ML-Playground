export type GridPos = { r: number; c: number };

export type PathRunState = {
  grid: {
    rows: number;
    cols: number;
    start?: GridPos;
    goal?: GridPos;
    walls: Set<string>;
    weights: Map<string, number>;
  };
  highlights: {
    visited: Set<string>;
    frontier: Set<string>;
    path: Set<string>;
    current?: GridPos;
  };
  metrics: {
    steps: number;
    visited: number;
    frontierAdds: number;
    frontierRemoves: number;
    relaxations: number;
    pathWrites: number;
    done: boolean;
  };
  activeLine?: string;
  meta?: PathStepMeta;
};

export type PathStepMeta = {
  line: string;
  node?: string;
  from?: string;
  to?: string;
  current?: { r: number; c: number };

  // Optional numeric fields for Dijkstra/A*
  dist?: number;
  newDist?: number;
  cost?: number;
  g?: number;
  h?: number;
  f?: number;
};

export type PathStep = {
  actions: PathAction[];
  meta?: PathStepMeta;
};

export type PathAction =
  | { type: "visit"; pos: GridPos }
  | { type: "frontierAdd"; pos: GridPos }
  | { type: "frontierRemove"; pos: GridPos }
  | { type: "setCurrent"; pos: GridPos }
  | { type: "setPath"; path: GridPos[] }
  | { type: "setWall"; pos: GridPos; isWall: boolean }
  | { type: "setWeight"; pos: GridPos; weight?: number }
  | { type: "setStart"; pos: GridPos }
  | { type: "setGoal"; pos: GridPos }
  | { type: "done" };
