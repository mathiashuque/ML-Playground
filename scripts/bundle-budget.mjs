#!/usr/bin/env node
// Bundle-size budget gate (minifase 3.3, docs/plan-de-mejoras.md sección 3).
//
// Next.js 16's Turbopack `next build` no longer prints a "First Load JS"
// table to stdout (see node_modules/next/dist/docs/01-app/03-api-reference/06-cli/next.md,
// the `next build` example itself has no size column) — this is one of the
// breaking changes AGENTS.md warns about. The same numbers still exist as a
// build artifact though: `.next/diagnostics/route-bundle-stats.json`, an
// array of `{ route, firstLoadUncompressedJsBytes, firstLoadChunkPaths }`,
// one entry per route. This script reads that file instead of stdout.
//
// Usage:
//   node scripts/bundle-budget.mjs          # check current build against the baseline
//   node scripts/bundle-budget.mjs --update # (re)write the baseline from the current build
//
// Requires a fresh `npm run build` to have already run.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const statsPath = path.join(rootDir, ".next/diagnostics/route-bundle-stats.json");
const baselinePath = path.join(rootDir, "bundle-budget-baseline.json");

// A route may regress up to this fraction above its baseline before the
// gate fails. Wide enough to absorb normal dependency/minifier churn,
// tight enough to catch an accidentally-unsplit chunk or a heavy import
// that should have been dynamic.
const MARGIN = 0.15;

function readRouteStats() {
  if (!existsSync(statsPath)) {
    console.error(`No se encontró ${path.relative(rootDir, statsPath)}. Corré "npm run build" primero.`);
    process.exit(1);
  }
  const raw = JSON.parse(readFileSync(statsPath, "utf8"));
  /** @type {Record<string, number>} */
  const sizes = {};
  for (const entry of raw) {
    sizes[entry.route] = entry.firstLoadUncompressedJsBytes;
  }
  return sizes;
}

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

const currentSizes = readRouteStats();
const shouldUpdate = process.argv.includes("--update");

if (shouldUpdate) {
  const baseline = {
    generatedAt: new Date().toISOString().slice(0, 10),
    marginNote: `Umbral de fallo: ${Math.round(MARGIN * 100)}% por encima de estos valores. Actualizar con "npm run budget:bundle:update" tras un next build fresco cuando el crecimiento sea intencional (nueva demo, dependencia justificada) y documentar por qué en el commit.`,
    routes: currentSizes,
  };
  writeFileSync(baselinePath, `${JSON.stringify(baseline, null, 2)}\n`);
  console.log(`Baseline actualizado: ${path.relative(rootDir, baselinePath)}`);
  for (const [route, bytes] of Object.entries(currentSizes)) {
    console.log(`  ${route}: ${formatKb(bytes)}`);
  }
  process.exit(0);
}

if (!existsSync(baselinePath)) {
  console.error(
    `No existe ${path.relative(rootDir, baselinePath)}. Corré "npm run budget:bundle:update" para crearlo la primera vez.`,
  );
  process.exit(1);
}

const baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
const baselineRoutes = baseline.routes ?? {};

const failures = [];
const rows = [];

for (const [route, bytes] of Object.entries(currentSizes)) {
  const baselineBytes = baselineRoutes[route];
  if (baselineBytes === undefined) {
    failures.push(
      `${route}: ruta nueva sin entrada en el baseline (${formatKb(bytes)}). Corré "npm run budget:bundle:update" y commiteá el resultado a propósito.`,
    );
    continue;
  }
  const limit = baselineBytes * (1 + MARGIN);
  const growthPct = ((bytes - baselineBytes) / baselineBytes) * 100;
  rows.push(
    `  ${route}: ${formatKb(bytes)} (baseline ${formatKb(baselineBytes)}, ${growthPct >= 0 ? "+" : ""}${growthPct.toFixed(1)}%)`,
  );
  if (bytes > limit) {
    failures.push(
      `${route}: ${formatKb(bytes)} supera el límite de ${formatKb(limit)} (baseline ${formatKb(baselineBytes)} + ${Math.round(MARGIN * 100)}%). Si el crecimiento es intencional, corré "npm run budget:bundle:update" y commiteá el baseline nuevo junto con la justificación.`,
    );
  }
}

console.log("Presupuesto de bundle por ruta:");
for (const row of rows) console.log(row);

if (failures.length > 0) {
  console.error("\nPresupuesto de bundle excedido:");
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log("\nDentro de presupuesto.");
