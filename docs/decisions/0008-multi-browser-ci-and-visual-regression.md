# 0008 — Playwright multi-navegador y regresión visual en CI

## Estado

Aceptada.

## Contexto

ADR 0007 dejó Playwright limitado al proyecto `chromium` explícitamente para
que lo que corre en CI y en local sea idéntico, dado que este entorno de
desarrollo no tiene `sudo` para instalar las dependencias de sistema de
Firefox/WebKit. La minifase 3.1 (`docs/plan-de-mejoras.md`, sección 1) revisó
esa limitación: sigue siendo cierta localmente (`npx playwright install
firefox webkit` descarga los binarios pero falla la validación de
dependencias de host sin `sudo`), pero `ubuntu-latest` en CI corre como root,
así que `playwright install --with-deps` no tiene ese impedimento ahí.

Por separado, la auditoría de integración de la minifase 2.8 encontró un bug
real (el gráfico de inercia de K-Means no dibujaba ningún punto tras la
primera asignación) que ningún test unitario ni de interacción detectó: un
`<polyline>` de un solo punto es SVG válido y pasa cualquier aserción sobre
la forma del DOM. Solo una captura de pantalla manual lo reveló.

## Decisión

- `playwright.config.ts` declara los tres proyectos (`chromium`, `firefox`,
  `webkit`). Se acepta la asimetría que ADR 0007 quería evitar: localmente
  solo `chromium` es utilizable sin `sudo`; los tres corren en CI. Esto es
  preferible a mantener cobertura cruzada nula solo por simetría.
- `.github/workflows/ci.yml` instala los tres navegadores
  (`playwright install --with-deps chromium firefox webkit`) en el job
  `e2e`, que ya corre después de lint/typecheck/test.
- Se añade `tests/e2e/visual-regression.spec.ts`: una captura por demo (seis)
  en su estado por defecto, más una captura de K-Means a mitad de ejecución
  (dos iteraciones completas avanzadas manualmente con «Avanzar medio
  paso», nunca con el timer de auto-play) — el estado que expuso el bug
  original. Cada demo se sirve de su `DEFAULT_SEED` documentado en
  `src/lib/params/*.ts`, así que el dataset es determinista sin pasar
  parámetros por URL. `reducedMotion: "reduce"` se fuerza en el spec además
  del `animations: "disabled"` que Playwright aplica por defecto en
  `toHaveScreenshot`, para blindar contra cualquier transición CSS.
- Umbral de diferencia: `maxDiffPixelRatio: 0.02` (2% del viewport),
  suficiente para absorber diferencias de antialiasing/hinting entre
  sistema operativo y motor de renderizado sin ocultar una regresión real de
  layout o de datos. Las baselines se generan una vez por navegador
  (`{spec}-{browser}-{platform}.png`, convención nativa de Playwright), así
  que Firefox/WebKit obtienen su propia baseline la primera vez que corren
  en CI, no una comparación cruzada con la de Chromium.
- Se añade `tests/e2e/tablet-breakpoint.spec.ts`: comprueba ausencia de
  overflow horizontal a 768px en el catálogo y en dos demos con layouts
  distintos (KNN, con tabla; K-Means, con controles laterales). La
  inspección manual al escribir este ADR no encontró ningún problema de
  layout real en ese ancho — Tailwind usa `sm` (640px) y `lg` (1024px) como
  breakpoints en este código, así que 768px cae dentro del rango de una sola
  columna en ambos casos y no expuso nada roto.

## Consecuencias

- Regenerar baselines cuando un cambio de diseño sea intencional requiere
  `npx playwright test tests/e2e/visual-regression.spec.ts
  --update-snapshots`, localmente para Chromium y una vez más en CI (o vía
  `--project=firefox`/`--project=webkit`) para los otros dos motores, y
  commitear los PNG resultantes.
- Un desarrollador local sin `sudo` no puede validar Firefox/WebKit antes de
  abrir un PR; CI es la única señal real para esos dos motores, así que un
  fallo ahí que no reproduce localmente no es necesariamente flaky — revisar
  el reporte HTML subido como artefacto antes de asumirlo.
- Las capturas de pantalla son más frágiles que una aserción sobre el DOM
  ante cambios de diseño intencionales (tipografía, espaciado, color): cada
  cambio de UI en una demo cubierta requiere regenerar su baseline como
  parte del mismo PR, no como seguimiento.
