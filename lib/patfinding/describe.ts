import type { useTranslations } from "next-intl";

// Keep this type local so you can call describe() from components without importing UI state types.
export type DescribePathRun = {
  activeLine?: string;

  // Optional: useful if you want status like "Visiting (r,c)"
  current?: { r: number; c: number };

  // Keep meta flexible like sorting
  meta?: Record<string, unknown>;
};

type TPath = ReturnType<typeof useTranslations<"pathfinding">>;

function getStepName(activeLine: string): string {
  return activeLine.includes(".") ? activeLine.split(".").pop()! : activeLine;
}

function getStatusKey(algorithmKey: string, activeLine: string): string {
  const stepName = getStepName(activeLine);
  return `algorithms.${algorithmKey}.status.${stepName}`;
}

export function safeT(
  t: TPath,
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
        console.debug("[path status missing vars]", { key, missing, vars, raw });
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

function numberFromMeta(
  meta: DescribePathRun["meta"],
  key: string,
): number | undefined {
  const v = meta?.[key];
  return typeof v === "number" ? v : undefined;
}

function stringFromMeta(
  meta: DescribePathRun["meta"],
  key: string,
): string | undefined {
  const v = meta?.[key];
  return typeof v === "string" ? v : undefined;
}

function addIfNum(
  vars: Record<string, string | number | Date>,
  meta: DescribePathRun["meta"],
  key: string,
) {
  const v = numberFromMeta(meta, key);
  if (v !== undefined) vars[key] = v;
}

function addIfStr(
  vars: Record<string, string | number | Date>,
  meta: DescribePathRun["meta"],
  key: string,
) {
  const v = stringFromMeta(meta, key);
  if (v !== undefined) vars[key] = v;
}

function posToString(pos?: { r: number; c: number }) {
  return pos ? `${pos.r},${pos.c}` : undefined;
}

function extractVars(run: DescribePathRun): Record<string, string | number | Date> {
  const { meta } = run;

  const vars: Record<string, string | number | Date> = {};

  // Common numeric vars (good for Dijkstra/A*)
  addIfNum(vars, meta, "dist");
  addIfNum(vars, meta, "newDist");
  addIfNum(vars, meta, "cost");

  // Grid coordinates (either as numbers or string keys)
  addIfNum(vars, meta, "r");
  addIfNum(vars, meta, "c");
  addIfNum(vars, meta, "fromR");
  addIfNum(vars, meta, "fromC");
  addIfNum(vars, meta, "toR");
  addIfNum(vars, meta, "toC");

  // Prebuilt strings if your runner provides them
  addIfStr(vars, meta, "node");
  addIfStr(vars, meta, "from");
  addIfStr(vars, meta, "to");

  // If node/from/to aren't provided, synthesize them from coords or current
  const r = typeof vars.r === "number" ? vars.r : undefined;
  const c = typeof vars.c === "number" ? vars.c : undefined;

  if (vars.node == null) {
    if (r != null && c != null) vars.node = `${r},${c}`;
    else {
      const cur = (meta?.current as { r: number; c: number } | undefined) ?? run.current;
      const s = posToString(cur);
      if (s) vars.node = s;
    }
  }

  const fromR = typeof vars.fromR === "number" ? vars.fromR : undefined;
  const fromC = typeof vars.fromC === "number" ? vars.fromC : undefined;
  const toR = typeof vars.toR === "number" ? vars.toR : undefined;
  const toC = typeof vars.toC === "number" ? vars.toC : undefined;

  if (vars.from == null && fromR != null && fromC != null) vars.from = `${fromR},${fromC}`;
  if (vars.to == null && toR != null && toC != null) vars.to = `${toR},${toC}`;

  return vars;
}

export function describePathfindingStatus(
  t: TPath,
  algorithmKey: string,
  run: DescribePathRun,
) {
  if (!run.activeLine) return t("status.waiting");

  const key = getStatusKey(algorithmKey, run.activeLine);
  const vars = extractVars(run);

  return safeT(t, key, vars);
}