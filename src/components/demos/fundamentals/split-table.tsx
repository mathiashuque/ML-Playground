import type { FundamentalsSample } from "@/lib/ml/fundamentals-dataset";
import { formatNumber } from "@/lib/ml/format";

export type PartitionName = "train" | "validation" | "test";

const PARTITION_LABELS: Record<PartitionName, string> = {
  train: "Entrenamiento",
  validation: "Validación",
  test: "Test",
};

interface SplitTableProps {
  train: FundamentalsSample[];
  validation: FundamentalsSample[];
  test: FundamentalsSample[];
}

/**
 * One row per sample with its partition spelled out as text (not just a
 * color) so partition membership never depends on distinguishing hues.
 */
export function SplitTable({ train, validation, test }: SplitTableProps) {
  const rows: { sample: FundamentalsSample; partition: PartitionName }[] = [
    ...train.map((sample) => ({ sample, partition: "train" as const })),
    ...validation.map((sample) => ({ sample, partition: "validation" as const })),
    ...test.map((sample) => ({ sample, partition: "test" as const })),
  ].sort((a, b) => a.sample.id - b.sample.id);

  return (
    <div className="max-h-64 overflow-y-auto border border-border">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">
          Tabla de muestras del dataset sintético con la partición (entrenamiento, validación o test) asignada
          a cada una.
        </caption>
        <thead className="sticky top-0 bg-surface-raised">
          <tr>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              #
            </th>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              x
            </th>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              y
            </th>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              Partición
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ sample, partition }) => (
            <tr key={sample.id} className="border-t border-border">
              <td className="px-3 py-1.5 font-mono text-xs text-muted-foreground">{sample.id}</td>
              <td className="px-3 py-1.5 font-mono text-xs text-foreground">{formatNumber(sample.x, 2)}</td>
              <td className="px-3 py-1.5 font-mono text-xs text-foreground">{formatNumber(sample.y, 2)}</td>
              <td className="px-3 py-1.5 text-xs text-foreground">{PARTITION_LABELS[partition]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
