# Changelog

Registro legible por fase, pensado para alguien que visita el repo como
portfolio y quiere ver progreso sin leer el historial de commits uno por
uno. No sigue [Keep a Changelog](https://keepachangelog.com/) al pie de la
letra — no hay versiones publicadas, así que el formato agrupa por fase y
minifase en vez de por versión semántica.

Las entradas de la Fase 1 y la Fase 2 son retroactivas, reconstruidas a
partir del historial real de commits (`git log`) y del estado actual del
repo (README, ADRs); no existen en este repo los prompts `01`/`02`/`02.1`
a `02.8` que las originaron — solo los de la Fase 3 (`prompts/03*.md`) están
presentes —, así que esas dos fases se describen por lo que el código y los
commits muestran haber producido, no citando un prompt fuente.

## Convención para entradas nuevas

Al cerrar una minifase de `docs/plan-de-mejoras.md`, añade su entrada aquí
bajo la fase correspondiente (crea la sección de fase si es la primera
minifase que cierra): título de la minifase, fecha, y una o dos frases de
qué cambió para quien lee el repo por fuera, no un resumen técnico
exhaustivo — eso ya vive en el ADR correspondiente (si aplica) y en el
reporte de entrega de la minifase. Enlaza el ADR si la minifase creó uno.

## Fase 3 — Mejoras post-MVP

Índice en `prompts/03-fase-3-mejoras.md`; cada minifase corresponde a una
sección de `docs/plan-de-mejoras.md`.

- **3.6 — Profundidad algorítmica** (2026-08-06). Curvas ROC/PR en
  fundamentos, nueva demo de regresión logística, un ensamble (bagging)
  sobre el árbol de decisión existente, y `n_init`/método del codo en
  K-Means.
- **3.5 — Producto: glosario y modo comparación** (2026-08-06). Página
  `/glosario` derivada de `relatedConcepts` con enlaces cruzados
  verificados en ambas direcciones, y modo comparación (`/comparar`) para
  KNN vs. árbol de decisión sobre un dataset compartido. Ver ADR 0014.
- **3.4 — Producto: exportar, deshacer y datasets reales** (2026-08-06).
  Deshacer con Ctrl/Cmd+Z en las superficies editables (regresión, matriz de
  fundamentos, documentos de TF-IDF), exportar CSV en KNN/TF-IDF/fundamentos,
  y el dataset real de Iris como preset de KNN. Ver ADR 0011, ADR 0012, ADR
  0013.
- **3.3 — Rendimiento y presupuesto de CI** (2026-08-06). Presupuesto de
  tamaño de bundle por ruta en CI (`scripts/bundle-budget.mjs`); la frontera
  de KNN se remidió y se decidió no mover a un Web Worker por ahora. Ver
  ADR 0010.
- **3.2 — Accesibilidad** (2026-08-06). Auditoría con el árbol ARIA de
  Playwright sobre catálogo, tabla de regresión y máquina de estados de
  K-Means; corrigió el menú móvil sin cierre por Escape y el spam de
  `aria-live` durante la reproducción automática. Atajo de teclado (barra
  espaciadora) y toggle manual de tema. Ver ADR 0009.
- **3.1 — Testing y calidad** (2026-08-06). Tests de regresión visual y de
  breakpoint de tablet, Playwright en Firefox/WebKit además de Chromium en
  CI, rendimiento como señal de CI (`performance.bench.ts`), reporte de
  cobertura. Ver ADR 0008.

## Fase 2 — Seis demos completas (2026-07-27 – 2026-08-06)

Reconstruida de los commits `c3b5b4a` a `a1d982e` y del estado actual de
`README.md` ("Estado actual").

- Base compartida: PRNG determinista con seed, generación y partición de
  datasets, distancias, escalado y formatos, componentes SVG con resumen
  textual, catálogo tipado con filtros y `demoPageRegistry`.
- **Regresión lineal**: OLS, descenso de gradiente paso a paso, MSE, R²,
  scatter plot, curva de pérdida, tabla editable de puntos.
- **KNN**: datasets de blobs y círculos concéntricos, distancia euclídea o
  Manhattan, escalado activable, frontera de decisión, ranking de vecinos,
  casos educativos reproducibles.
- **Árbol de decisión**: CART propio (Gini, ganancia ponderada, desempates
  deterministas), regiones exactas por hoja, diagrama del árbol con camino
  resaltado, comparación de profundidad, casos de under/overfitting e
  inestabilidad.
- **K-Means**: Lloyd's algorithm propio con fases de asignación/actualización
  observables, inicialización aleatoria o k-means++, resolución de clusters
  vacíos, controles de reproducción, gráfico de inercia, casos educativos.
- **TF-IDF y similitud del coseno**: pipeline léxico propio (normalización
  Unicode, tokenización, TF, IDF suavizado, similitud del coseno, ranking
  con desempate), ejemplos cargables incluido un caso de fallo léxico
  explícito, documentos editables, advertencia de privacidad por URL.
- **Fundamentos**: partición train/validation/test reproducible, métricas
  de clasificación (accuracy, precision, recall, F1, specificity) sobre
  matriz de confusión editable, ajuste polinómico con contraste de
  under/overfitting.
- Estado reproducible por URL en las seis demos, página Engineering, ADRs
  0001-0006, tests unitarios y de interacción con Vitest.

## Fase 1 — Base del proyecto (2026-07-25)

Reconstruida de los commits `f444887` e `113713c`.

- Commit inicial e inicialización de la aplicación Next.js con TypeScript y
  Tailwind CSS.
