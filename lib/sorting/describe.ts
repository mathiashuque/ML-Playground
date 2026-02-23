import type { useTranslations } from "next-intl";

// Keep this type local so you can call describe() from components without importing UI state types.
export type DescribeRun = {
  activeLine?: string;
  array: number[];
  highlights: { compare?: [number, number]; swap?: [number, number] };
  meta?: Record<string, unknown>;
};

type TSorting = ReturnType<typeof useTranslations<"sorting">>;

function getStepName(activeLine: string): string {
  return activeLine.includes(".") ? activeLine.split(".").pop()! : activeLine;
}

function getStatusKey(algorithmKey: string, activeLine: string): string {
  const stepName = getStepName(activeLine);
  return `algorithms.${algorithmKey}.status.${stepName}`;
}

export function safeT(
  t: TSorting,
  key: string,
  vars: Record<string, unknown>,
  fallbackKey = "status.processing",
) {
  try {
    const raw = t.raw(key);

    if (typeof raw === "string") {
      const needed = Array.from(raw.matchAll(/\{(\w+)\}/g)).map((m) => m[1]);

      const missing = needed.filter((name) => vars[name] == null);
      if (missing.length) {
        console.debug("[status missing vars]", { key, missing, vars, raw });
      }

      const picked: Record<string, string | number | Date> = {};
      for (const name of needed) {
        picked[name] = (vars[name] ?? "…") as string | number | Date;
      }

      return t(key, picked);
    }

    return t(key, vars as Record<string, string | number | Date>);
  } catch {
    return t(fallbackKey);
  }
}

function numberFromMeta(meta: DescribeRun["meta"], key: string): number | undefined {
  const v = meta?.[key];
  return typeof v === "number" ? v : undefined;
}

function addIfNum(vars: Record<string, string | number | Date>, meta: DescribeRun["meta"], key: string) {
  const v = numberFromMeta(meta, key);
  if (v !== undefined) vars[key] = v;
}

function extractVars(run: DescribeRun): Record<string, string | number | Date> {
  const { array, highlights, meta } = run;
  const { compare, swap } = highlights;

  const vars: Record<string, string | number | Date> = {};

  // Common meta vars used across algorithms
  addIfNum(vars, meta, "i");
  addIfNum(vars, meta, "j");
  addIfNum(vars, meta, "low");
  addIfNum(vars, meta, "high");
  addIfNum(vars, meta, "pass");
  addIfNum(vars, meta, "prevI");
  addIfNum(vars, meta, "min");
  addIfNum(vars, meta, "key");
  addIfNum(vars, meta, "root");
  addIfNum(vars, meta, "end");

  // Merge-sort specifics
  addIfNum(vars, meta, "mid");
  addIfNum(vars, meta, "midPlus");
  addIfNum(vars, meta, "index");
  addIfNum(vars, meta, "value");

  // Derive mid/midPlus if missing but low/high exist
  const low = typeof vars.low === "number" ? vars.low : undefined;
  const high = typeof vars.high === "number" ? vars.high : undefined;

  if (vars.mid == null && low != null && high != null) {
    vars.mid = Math.floor((low + high) / 2);
  }
  if (vars.mid != null && vars.midPlus == null && typeof vars.mid === "number") {
    vars.midPlus = vars.mid + 1;
  }

  // Compare-derived values
  if (compare) {
    vars.a = array[compare[0]];
    vars.b = array[compare[1]];
  } else {
    const i = typeof vars.i === "number" ? vars.i : undefined;
    if (i != null) vars.a = array[i];
  }

  // Swap-derived values (your current convention: post-swap array)
  if (swap) {
    vars.left = array[swap[1]];
    vars.right = array[swap[0]];
  }

  // Pivot (quick sort)
  const pivotValue = numberFromMeta(meta, "pivotValue");
  const pivotIndex = numberFromMeta(meta, "pivotIndex");

  if (pivotValue !== undefined) vars.pivot = pivotValue;
  else if (pivotIndex !== undefined) vars.pivot = array[pivotIndex];

  return vars;
}

export function describeStatus(
  t: TSorting,
  algorithmKey: string,
  run: DescribeRun,
) {
  if (!run.activeLine) return t("status.waiting");

  const key = getStatusKey(algorithmKey, run.activeLine);
  const vars = extractVars(run);

  return safeT(t, key, vars);
}