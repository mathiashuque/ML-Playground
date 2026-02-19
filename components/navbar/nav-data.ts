export type NavLink = { key: string; href: string };

export const topLinks: NavLink[] = [
  { key: "home", href: "/" },
  { key: "visualizer", href: "/visualizer" },
  { key: "about", href: "/about" },
];

export const categories: { labelKey: string; items: NavLink[] }[] = [
  {
    labelKey: "sorting",
    items: [
      { key: "bubble", href: "/sorting/bubble" },
      { key: "selection", href: "/sorting/selection" },
      { key: "insertion", href: "/sorting/insertion" },
      { key: "merge", href: "/sorting/merge" },
      { key: "quick", href: "/sorting/quick" },
    ],
  },
  {
    labelKey: "pathfinding",
    items: [
      { key: "bfs", href: "/pathfinding/bfs" },
      { key: "dfs", href: "/pathfinding/dfs" },
      { key: "dijkstra", href: "/pathfinding/dijkstra" },
      { key: "astar", href: "/pathfinding/astar" },
    ],
  },
  {
    labelKey: "graph",
    items: [
      { key: "prim", href: "/graph/prim" },
      { key: "kruskal", href: "/graph/kruskal" },
      { key: "topologicalSort", href: "/graph/topological-sort" },
    ],
  },
];
