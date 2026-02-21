import { notFound } from "next/navigation";
import { SortingShell } from "@/components/visualizer/sorting/SortingShell";

const SORTING_ALGORITHMS = new Set([
  "bubble",
  "quick",
  "merge",
  "insertion",
  "selection",
  "heap",
]);

type Props = {
  params: Promise<{ algorithm: string }>;
};

export default async function SortingAlgorithmPage({ params }: Props) {
  const { algorithm } = await params;
  console.log("algorithm:", algorithm);

  if (!SORTING_ALGORITHMS.has(algorithm)) notFound();

  return <SortingShell algorithmKey={algorithm} />;
}
