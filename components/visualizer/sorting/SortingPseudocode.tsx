"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/components/navbar/utils";

type Props = {
  algorithmKey: string;
  activeLine?: string;
};

function toMessageKey(lineId: string) {
  // next-intl keys can't contain "."
  return lineId.replaceAll(".", "_");
}

function stripPrefix(line?: string) {
  if (!line) return undefined;
  return line.includes(".") ? line.split(".").pop() : line;
}

export function SortingPseudocode({ algorithmKey, activeLine }: Props) {
  const t = useTranslations(`sorting.algorithms.${algorithmKey}`);

  let order: string[] | undefined;
  try {
    order = t.raw("pseudocode.order") as unknown as string[];
  } catch {
    order = undefined;
  }

  const lineIds = order ?? [];
  const activeId = stripPrefix(activeLine); // ✅ critical

  const lines =
    lineIds.length > 0
      ? lineIds.map((id) => ({
          id,
          text: t(`pseudocode.lines.${toMessageKey(id)}`),
        }))
      : [{ id: "none", text: t("pseudocode.empty") }];

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 flex flex-col w-full h-full">
      <div className="text-lg font-mono text-slate-900 dark:text-slate-100">
        {t("pseudocode.title")}
      </div>

      <div className="text-xs opacity-70">
        activeLine: {activeLine} → {stripPrefix(activeLine)}
      </div>

      <div className="rounded-lg bg-slate-900/5 dark:bg-slate-800/40 p-3">
        <pre className="text-sm font-mono text-slate-800 dark:text-slate-200 leading-6">
          {lines.map((line) => (
            <div
              key={line.id}
              className={cn(
                "whitespace-pre rounded-md px-2",
                line.id === activeId && // ✅ compare to activeId, not activeLine
                  "bg-amber-300/40 dark:bg-amber-400/20 ring-1 ring-amber-400/40",
              )}
            >
              {line.text}
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}
