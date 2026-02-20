"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/components/navbar/utils";

type Props = {
  algorithmKey: string;
  activeLine?: string;
};

const PSEUDOCODE_IDS: Record<string, { lineIds: string[] }> = {
  bubble: {
    lineIds: ["bubble.outer", "bubble.inner", "bubble.compare", "bubble.swap"],
  },
};

function toMessageKey(lineId: string) {
  // next-intl keys can't contain "."
  return lineId.replaceAll(".", "_");
}

export function SortingPseudocode({ algorithmKey, activeLine }: Props) {
  const t = useTranslations("sorting.pseudocode");

  const entry = PSEUDOCODE_IDS[algorithmKey];

  const lines = entry?.lineIds?.length
    ? entry.lineIds.map((id) => ({
        id,
        text: t(`${algorithmKey}.lines.${toMessageKey(id)}`),
      }))
    : [{ id: "none", text: t("empty") }];

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 flex flex-col w-full h-full">
      <div className="text-lg font-mono text-slate-900 dark:text-slate-100">
        {t("title")}
      </div>
      <div className="rounded-lg bg-slate-900/5 dark:bg-slate-800/40 p-3">
        <pre className="text-sm font-mono text-slate-800 dark:text-slate-200 leading-6">
          {lines.map((line) => (
            <div
              key={line.id}
              className={cn(
                "whitespace-pre rounded-md px-2",
                line.id === activeLine &&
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
