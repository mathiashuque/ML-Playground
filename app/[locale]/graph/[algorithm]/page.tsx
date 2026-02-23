import { GraphShell } from "@/components/visualizer/graph/graphShell";
import { notFound } from "next/navigation";

const PATHFINDING_ALGORITHMS = new Set(["prim", "kruskal", "topological-sort"]);

type Props = {
  params: Promise<{ algorithm: string }>;
};

export default async function PathfindingAlgorithmPage({ params }: Props) {
  const { algorithm } = await params;

  if (!PATHFINDING_ALGORITHMS.has(algorithm)) notFound();

  return <GraphShell algorithmKey={algorithm} />;
}
