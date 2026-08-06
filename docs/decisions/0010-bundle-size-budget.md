# 0010 — Presupuesto de tamaño de bundle en CI

## Estado

Aceptada.

## Contexto

La minifase 3.3 (`docs/plan-de-mejoras.md`, sección 3) pidió capturar los
tamaños por ruta que reporta `next build` y fallar CI si crecen sin control.
El plan asumía que esos tamaños siguen imprimiéndose en la salida de
`next build` como en versiones anteriores de Next.js (tabla "First Load
JS"). En Next.js 16.2.11 con Turbopack ya no es así: `next build` solo
imprime el árbol de rutas, sin columna de tamaños (confirmado tanto en la
salida real de este proyecto como en el propio ejemplo de
`node_modules/next/dist/docs/01-app/03-api-reference/06-cli/next.md`, que
tampoco muestra tamaños) — otro caso del aviso de `AGENTS.md` sobre cambios
de comportamiento respecto a versiones anteriores.

Los números siguen existiendo como artefacto de build:
`.next/diagnostics/route-bundle-stats.json`, un array de
`{ route, firstLoadUncompressedJsBytes, firstLoadChunkPaths }`. Es más
fácil de consumir en un script que parsear stdout de todos modos (JSON
estructurado en vez de una tabla de texto pensada para lectura humana), así
que se usó como fuente en lugar de intentar reproducir la tabla vieja.

Next también expone `next experimental-analyze`, un analizador interactivo
de bundles (abre un servidor local o escribe archivos estáticos con
`--output`). Se descartó para este propósito porque produce una vista
explorable para humanos, no un número comparable programáticamente por CI.

## Decisión

- `scripts/bundle-budget.mjs` lee `route-bundle-stats.json` después de un
  `next build` y compara `firstLoadUncompressedJsBytes` por ruta contra
  `bundle-budget-baseline.json` (versionado en el repo). Falla si alguna
  ruta supera su baseline en más de un 15%.
- `npm run budget:bundle` corre el chequeo; `npm run budget:bundle:update`
  regenera el baseline completo desde el build actual — pensado para
  correrse a mano cuando el crecimiento es intencional (nueva demo,
  dependencia nueva justificada) y commitear el JSON resultante junto con
  esa justificación en el mensaje de commit.
- El paso corre en el job `build` de `.github/workflows/ci.yml`, inmediato
  después de `next build`, no como job separado — depende de artefactos que
  solo existen tras el build (`.next/diagnostics/`).
- Margen del 15%: suficientemente amplio para absorber fluctuación normal
  del minificador/dependencias entre builds, suficientemente ajustado para
  atrapar un chunk que debería haberse dividido o un import pesado que
  debería ser dinámico.
- Una ruta nueva sin entrada en el baseline hace fallar el chequeo
  explícitamente (no se agrega sola en silencio) — fuerza una actualización
  consciente del baseline la primera vez que se agrega una demo o ruta.

## Consecuencias

- El gate depende de un artefacto de diagnóstico de Next.js
  (`.next/diagnostics/route-bundle-stats.json`) que no es parte de la API
  pública documentada de Next.js; si una futura versión cambia su forma o
  ubicación, `scripts/bundle-budget.mjs` necesitará ajustarse.
- `bundle-budget-baseline.json` es responsabilidad manual: nadie más que
  quien introduce el crecimiento sabe si es intencional, así que el script
  nunca lo actualiza solo.
- No mide tamaño comprimido (gzip/brotli) porque `route-bundle-stats.json`
  solo expone el tamaño sin comprimir; suficiente para detectar una
  regresión relativa, no para presupuestar el peso real de red.
