import { PathfindingShell } from "@/components/visualizer/pathfinding/PathfindingShell";
import { notFound } from "next/navigation";


const PATHFINDING_ALGORITHMS = new Set(["dfs", "bfs", "dijkstra", "astar"]);

type Props = {
  params: Promise<{ algorithm: string }>;
};

export default async function PathfindingAlgorithmPage({ params }: Props) {
  const { algorithm } = await params;

  if (!PATHFINDING_ALGORITHMS.has(algorithm)) notFound();

  return <PathfindingShell algorithmKey={algorithm} />;
}
