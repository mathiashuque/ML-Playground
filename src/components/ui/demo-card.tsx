import Link from "next/link";
import type { Demo } from "@/types/demo";
import { categoryLabels, difficultyLabels } from "@/data/taxonomy";
import { StatusBadge } from "@/components/ui/status-badge";

export function DemoCard({ demo }: { demo: Demo }) {
  return (
    <li className="group relative border border-border bg-surface transition-colors hover:border-border-strong">
      <div className="flex h-full flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <span className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
            {categoryLabels[demo.category]} · {difficultyLabels[demo.difficulty]}
          </span>
          <StatusBadge status={demo.status} />
        </div>

        <h3 className="text-lg font-semibold tracking-tight text-foreground">
          <Link href={`/demos/${demo.slug}`} className="static after:absolute after:inset-0">
            {demo.name}
          </Link>
        </h3>

        <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
          {demo.shortDescription}
        </p>

        {demo.relatedConcepts.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {demo.relatedConcepts.slice(0, 3).map((concept) => (
              <li
                key={concept}
                className="rounded-sm border border-border px-2 py-0.5 text-xs text-muted-foreground"
              >
                {concept}
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}
