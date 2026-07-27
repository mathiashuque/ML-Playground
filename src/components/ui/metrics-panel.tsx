export interface Metric {
  label: string;
  value: string;
  description?: string;
}

export function MetricsPanel({
  metrics,
  title,
}: {
  metrics: Metric[];
  title?: string;
}) {
  return (
    <div className="border border-border bg-surface p-5">
      {title && (
        <h3 className="mb-4 font-mono text-xs uppercase tracking-wide text-muted-foreground">
          {title}
        </h3>
      )}
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {metrics.map((metric) => (
          <div key={metric.label} className="flex flex-col gap-1">
            <dt className="text-sm text-muted-foreground">{metric.label}</dt>
            <dd className="font-mono text-2xl font-semibold text-foreground">
              {metric.value}
            </dd>
            {metric.description && (
              <p className="text-xs text-muted-foreground">{metric.description}</p>
            )}
          </div>
        ))}
      </dl>
    </div>
  );
}
