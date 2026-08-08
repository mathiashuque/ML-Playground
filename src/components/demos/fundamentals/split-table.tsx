import type { FundamentalsSample } from "@/lib/ml/fundamentals-dataset";
import { formatNumber } from "@/lib/ml/format";
import type { Locale } from "@/i18n/config";
import { getFundamentalsContent } from "./content";

export type PartitionName = "train" | "validation" | "test";

interface SplitTableProps {
  train: FundamentalsSample[];
  validation: FundamentalsSample[];
  test: FundamentalsSample[];
  lang: Locale;
}

/**
 * One row per sample with its partition spelled out as text (not just a
 * color) so partition membership never depends on distinguishing hues.
 */
export function SplitTable({ train, validation, test, lang }: SplitTableProps) {
  const content = getFundamentalsContent(lang);
  const partitionLabels: Record<PartitionName, string> = content.partitionLabels;
  const rows: { sample: FundamentalsSample; partition: PartitionName }[] = [
    ...train.map((sample) => ({ sample, partition: "train" as const })),
    ...validation.map((sample) => ({ sample, partition: "validation" as const })),
    ...test.map((sample) => ({ sample, partition: "test" as const })),
  ].sort((a, b) => a.sample.id - b.sample.id);

  return (
    <div className="max-h-64 overflow-y-auto border border-border">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{content.splitTableCaption}</caption>
        <thead className="sticky top-0 bg-surface-raised">
          <tr>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              {content.splitTableColumnHeaders.index}
            </th>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              {content.splitTableColumnHeaders.x}
            </th>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              {content.splitTableColumnHeaders.y}
            </th>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              {content.splitTableColumnHeaders.partition}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ sample, partition }) => (
            <tr key={sample.id} className="border-t border-border">
              <td className="px-3 py-1.5 font-mono text-xs text-muted-foreground">{sample.id}</td>
              <td className="px-3 py-1.5 font-mono text-xs text-foreground">{formatNumber(sample.x, 2)}</td>
              <td className="px-3 py-1.5 font-mono text-xs text-foreground">{formatNumber(sample.y, 2)}</td>
              <td className="px-3 py-1.5 text-xs text-foreground">{partitionLabels[partition]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
