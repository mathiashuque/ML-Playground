export type NavLink = { name: string; href: string };

export const topLinks: NavLink[] = [
  { name: "Home", href: "/" },
  { name: "Visualizer", href: "/visualizer" },
  { name: "About", href: "/about" },
];

export const categories: { label: string; items: NavLink[] }[] = [
  {
    label: "Sorting",
    items: [
      { name: "Bubble", href: "/sorting/bubble" },
      { name: "Selection", href: "/sorting/selection" },
      { name: "Insertion", href: "/sorting/insertion" },
      { name: "Merge", href: "/sorting/merge" },
      { name: "Quick", href: "/sorting/quick" },
    ],
  },
  {
    label: "Pathfinding",
    items: [
      { name: "BFS", href: "/pathfinding/bfs" },
      { name: "DFS", href: "/pathfinding/dfs" },
      { name: "Dijkstra", href: "/pathfinding/dijkstra" },
      { name: "A*", href: "/pathfinding/astar" },
    ],
  },
  {
    label: "Graph",
    items: [
      { name: "Prim", href: "/graph/prim" },
      { name: "Kruskal", href: "/graph/kruskal" },
      { name: "Topological Sort", href: "/graph/topological-sort" },
    ],
  },
];
