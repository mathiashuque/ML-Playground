# Plan de mejoras — post cierre de Fase 2

Este documento es un backlog de ideas, no una lista de decisiones tomadas.
Los ADRs en `docs/decisions/` registran decisiones ya adoptadas; este
documento registra candidatas a evaluar más adelante, muchas surgidas
directamente de la auditoría de integración de la minifase 2.8. No implica
compromiso de implementarlas ni orden de prioridad estricto — cada sección
está ordenada de más a menos inmediata dentro de su propio tema.

Cada sección tiene un prompt de ejecución correspondiente en `prompts/`
(Fase 3, minifases 3.1-3.7 — ver `prompts/03-fase-3-mejoras.md` como índice).
Al ejecutar una minifase, márcalo aquí para conservar el registro de qué se
evaluó y cuándo.

## 1. Testing y calidad

**Ejecutada** (minifase 3.1, `prompts/03.1-testing-y-calidad.md`, 2026-08-06).
Los cinco ítems de esta sección se cerraron en la misma minifase:
`tests/e2e/visual-regression.spec.ts` (siete capturas: seis demos + K-Means a
mitad de ejecución, umbral `maxDiffPixelRatio: 0.02`), `playwright.config.ts`
con los tres proyectos de navegador (ADR 0008), `tests/e2e/tablet-breakpoint.spec.ts`
(sin hallazgos de layout que corregir a 768px), `src/lib/ml/performance.bench.ts` +
`performance.test.ts` (el segundo es el gate real de CI; `bench()` de Vitest no
tiene umbral de fallo propio) y `npm run test:coverage` (`@vitest/coverage-v8`,
sin umbral mínimo forzado — `src/lib/` quedó en ~96% líneas/ramas; los huecos
restantes son código defensivo inalcanzable desde la API pública, documentado en
`/engineering` en vez de forzado). Detalle completo en el reporte de esa
minifase; ADR 0008 registra la decisión de multi-navegador y regresión visual.

- **Tests visuales de regresión.** El bug real encontrado en esta fase (el
  gráfico de inercia de K-Means no dibujaba ningún punto tras la primera
  asignación) no lo detectó ningún test unitario — un `<polyline>` con un
  solo punto es sintácticamente válido y "pasa" cualquier aserción sobre el
  DOM. Solo lo detectó una captura de pantalla real. Playwright soporta
  `expect(page).toHaveScreenshot()` con baselines versionadas; añadir 5-6
  capturas (una por demo, en su estado por defecto y en un estado interesante
  como K-Means a mitad de ejecución) cerraría esta clase de bug con una
  inversión pequeña.
- **Playwright en Firefox y WebKit.** Hoy la suite corre solo en Chromium
  (ADR 0007) por una limitación de este entorno de desarrollo sin `sudo`. En
  CI (`ubuntu-latest`, con permisos de root) no hay ese impedimento; añadir
  los proyectos `firefox` y `webkit` a `playwright.config.ts` es un cambio de
  una línea una vez que se decida pagar el tiempo extra de CI.
- **Breakpoint de tablet.** La auditoría de esta fase verificó escritorio y
  móvil (375px) pero no un ancho intermedio (~768px), donde layouts en grid
  a veces rompen de formas que ni el layout de una columna ni el de
  desktop revelan.
- **Rendimiento como señal de CI, no solo medición puntual.** El benchmark de
  esta fase fue un script ad hoc, ejecutado y descartado. Vitest tiene modo
  `bench`; un archivo `*.bench.ts` con umbrales laxos (p. ej. "la frontera de
  KNN al máximo no debe superar 1000 ms") convertiría una regresión de
  rendimiento en un fallo de CI en vez de en algo que solo se nota mirando la
  demo.
- **Cobertura de líneas/branches.** Vitest no reporta cobertura hoy
  (`vitest run --coverage` no está en ningún script). No es necesario un
  umbral estricto, pero un reporte visible ayudaría a detectar ramas de error
  sin ejercitar — varias funciones tienen manejo de casos degenerados que los
  tests actuales podrían no estar cubriendo todos.

## 2. Accesibilidad

**Ejecutada** (minifase 3.2, `prompts/03.2-accesibilidad.md`, 2026-08-06). No
había lector de pantalla real disponible en este entorno de desarrollo
(headless, sin Orca/NVDA/VoiceOver instalados); en su lugar, la auditoría se
hizo con el árbol ARIA de Playwright (`locator.ariaSnapshot()`) más un
observador de mutaciones sobre las regiones `aria-live`/`role="status"`,
sobre catálogo con filtros, la tabla editable de regresión y la máquina de
estados de K-Means. Encontró y corrigió dos problemas reales: el menú móvil
no cerraba con Escape, y los cuadros de «Estado» de K-Means/regresión
re-anunciaban en cada medio paso/iteración durante la reproducción
automática (spam de `aria-live`, no solo una vez por transición). El atajo
de teclado (barra espaciadora, `aria-keyshortcuts`, sin conflicto con
campos/controles enfocados) y el toggle de tema (claro/oscuro/sistema,
persistente vía `localStorage`, sin parpadeo de hidratación gracias a un
script `beforeInteractive`) se implementaron sin hallazgos ambiguos que
documentar aparte. ADR 0009 registra la decisión del toggle de tema.
Detalle completo en el reporte de esa minifase.

- **Auditoría con lector de pantalla real.** La revisión de esta fase fue
  código + Playwright (que no tiene voz); nunca sustituye pasar VoiceOver o
  NVDA por al menos una demo completa, sobre todo la máquina de estados de
  K-Means y la tabla editable de puntos.
- **Atajos de teclado para reproducción.** Iniciar/pausar una simulación hoy
  requiere hacer foco en el botón. Un atajo tipo barra espaciadora (con
  cuidado de no interferir con inputs de texto enfocados) es un patrón
  esperado en reproductores.
- **Toggle manual de tema.** El tema sigue `prefers-color-scheme` del
  sistema sin opción de forzarlo desde la UI; algunos visitantes prefieren
  anular la preferencia del SO solo para un sitio.

## 3. Rendimiento

**Ejecutada** (minifase 3.3, `prompts/03.3-rendimiento-y-ci.md`, 2026-08-06).
Los dos ítems eran condicionales por diseño y ambos resolvieron en "medir
primero": `MAX_BOUNDARY_RESOLUTION` sigue en 80 y la frontera de KNN volvió
a medir ≈229 ms (mismo orden de magnitud que los ≈275 ms de la minifase
2.8, ver `/engineering`) — no se movió a un Web Worker; la condición que lo
justificaría (subir la resolución) no ocurrió. El presupuesto de bundle sí
se implementó: `scripts/bundle-budget.mjs` compara el JS de primera carga
por ruta (`.next/diagnostics/route-bundle-stats.json` — `next build` con
Turbopack ya no imprime la tabla "First Load JS" por stdout como versiones
anteriores de Next.js) contra `bundle-budget-baseline.json`, con margen del
15% y actualización explícita vía `npm run budget:bundle:update`; corre en
el job `build` de CI tras `next build`. ADR 0010 registra la decisión.
Detalle completo en el reporte de esa minifase.

- **Web Worker para la frontera de KNN si su resolución sube.**
  `MAX_BOUNDARY_RESOLUTION` (80) ya se eligió para mantenerse rápido en el
  hilo principal (~275 ms medidos en esta fase, ver `/engineering`). Si en el
  futuro se sube ese límite para mayor fidelidad visual, un Web Worker evita
  bloquear la interacción mientras se recalcula.
- **Presupuesto de bundle en CI.** No hay ningún chequeo de tamaño de bundle
  hoy; `next build` ya reporta tamaños por ruta en su salida, así que
  capturarlos y compararlos contra un umbral es barato de añadir.

## 4. Producto y experiencia

**Ejecutados** (minifase 3.4, `prompts/03.4-producto-exportar-deshacer-datasets.md`,
2026-08-06) los tres primeros ítems — deshacer, exportar, y un dataset real
opcional. `src/lib/hooks/use-undoable-state.ts` da deshacer con Ctrl/Cmd+Z
(20 pasos, un paso por edición confirmada — no por pulsación de tecla) a la
tabla de puntos de regresión, la matriz de confusión de fundamentos y el
editor de documentos de TF-IDF, sin tocar la URL (ADR 0011).
`src/components/ui/export-csv-button.tsx` añade "Exportar CSV" a la tabla de
vecinos de KNN, el ranking de TF-IDF y las métricas de fundamentos, generado
en cliente (ADR 0012). KNN gana un tercer preset, `iris`: el dataset real de
Fisher (1936), 150 flores reales, reproducible con solo `preset=iris` en la
URL (ADR 0013) — árbol de decisión y K-Means quedan sin él por presupuesto
de esta minifase, no por decisión en contra.

**Ejecutados** (minifase 3.5, `prompts/03.5-producto-glosario-comparacion.md`,
2026-08-06) los dos ítems restantes — glosario cruzado y modo comparación.
`src/data/glossary.ts` deriva sus 21 términos directamente de
`relatedConcepts` en vez de una lista mantenida a mano; `/glosario` define
cada uno y enlaza a las demos que lo usan, y los tags de "Conceptos
relacionados" en las seis demos enlazan de vuelta, con un test de
consistencia en ambas direcciones. El modo comparación (`/comparar`) cubre
un par — KNN vs. árbol de decisión, los dos clasificadores supervisados
sobre el mismo tipo de dataset sintético — con un dataset compartido
(mismo `seed`) verificado bit-idéntico al que generaría cada demo por
separado, e hiperparámetros de cada algoritmo bajo su propia clave de URL.
K-Means queda fuera por ser no supervisado (no comparte hiperparámetros ni
noción de "coinciden" con los otros dos), no por decisión en contra. ADR
0014 documenta ambos patrones. Detalle completo en el reporte de esa
minifase.

## 5. Profundidad algorítmica

**Ejecutados** (minifase 3.6, `prompts/03.6-profundidad-algoritmica.md`,
2026-08-06) los cuatro ítems, completos.

- **Curvas ROC/PR** en fundamentos: `src/lib/ml/classification-metrics.ts`
  gana `confusionAtThreshold`, `distinctThresholds`, `rocCurve`/`prCurve` y
  `rocAuc`/`prAuc` (regla del trapecio), reutilizando `precision`/`recall`/
  `specificity` existentes en vez de duplicar la aritmética. Como el módulo
  de fundamentos solo tenía una matriz de confusión agregada (sin scores por
  muestra), `buildPresetScoredSamples` sintetiza puntuaciones seedeadas que
  se reducen exactamente al preset elegido al umbral 0.5, para que la curva
  sea consistente con la matriz ya mostrada. Nuevo módulo
  `roc-pr-module.tsx`/`roc-pr-chart.tsx` en la demo de fundamentos, sobre
  `ChartFrame`.
- **Regresión logística**: nueva demo en `/demos/regresion-logistica`
  (`status: "disponible"`), descenso de gradiente sobre log-loss en
  `src/lib/ml/logistic-regression.ts`. Deliberadamente no comparte código de
  bajo nivel con `linear-regression.ts` — mismo patrón (`step`/`evaluate`/
  `run`, mismas constantes de convergencia) pero gradientes distintos, ya
  que el squashing sigmoide es justo el concepto pedagógico que la demo
  enseña; solo reutiliza `ConfusionCounts` y las métricas de clasificación.
  Dataset con casos degenerados (separación lineal perfecta, una sola
  clase), reproducible por URL, con contenido educativo de trade-offs frente
  a KNN y árbol de decisión.
- **Ensamble (bagging)** sobre el árbol de decisión: nueva sección dentro de
  la demo existente (`/demos/arbol-decision`), no una demo separada —
  reutiliza el mismo dataset/punto de consulta y solo añade dos parámetros
  de URL (`nTrees`, `ensembleSeed`) sobre el contrato existente, sin romper
  compatibilidad. `src/lib/ml/decision-tree-ensemble.ts` hace bootstrap
  determinista y muestreo de frontera por grid (a diferencia de los
  rectángulos exactos del árbol único) sin modificar el contrato de
  `buildDecisionTree`. Visualiza dos árboles individuales sobre bootstraps
  distintos junto al ensamble agregado para mostrar la reducción de
  varianza. Medido: construir 25 árboles (el máximo) sobre 360 puntos tarda
  ~43 ms.
- **`n_init` y método del codo** en K-Means: `runKMeansMultiStart` corre
  hasta `MAX_N_INIT = 10` inicializaciones con semillas derivadas
  determinísticamente de la semilla única de la demo y se queda con la de
  menor inercia; `computeElbowCurve` barre varios `k` sobre el mismo
  dataset. Medido en el peor caso (360 puntos): `n_init=10` ≈ 9 ms; barrido
  del codo `k=1..6` × `n_init=10` ≈ 28 ms — ambos muy por debajo de
  cualquier umbral de jank, así que `MAX_ITERATIONS` no necesitó cambiar.

Detalle completo (decisiones de diseño, cobertura de tests, mediciones) en
el reporte de esa minifase.

## 6. Infraestructura y experiencia de contribución

**Ejecutada** (minifase 3.7, `prompts/03.7-infraestructura-devex.md`,
2026-08-06). `CONTRIBUTING.md` documenta la convención de commits real (mayormente
`feat:`/`fix:`/`test:`/`docs:`/`chore:` estilo Conventional Commits, con nota
de que un puñado de commits tempranos de la Fase 2 no llevan prefijo), cómo
correr la suite E2E localmente incluida la limitación de Chromium-only
(ADR 0007, todavía vigente — sigue sin `sudo` en este entorno; ADR 0008
solo cambió qué corre en CI) y cómo se decide y redacta un ADR, enlazando a
"Cómo añadir una demo" del README en vez de duplicarla. `CHANGELOG.md`
agrupa por fase (no por versión semántica, decisión explícita documentada
en el propio archivo) con entradas retroactivas para la Fase 1 y la Fase 2
reconstruidas de `git log` y del README, ya que los prompts `01`/`02`/`02.1`
a `02.8` que menciona el prompt de esta minifase no existen en este repo —
solo los de la Fase 3 sí. Minifase puramente documental, sin cambios de
código de producto.

## Fuera de alcance por decisión explícita, no por olvido

Backend propio más allá de `/api/health`, autenticación, base de datos,
analytics, LLMs/embeddings/RAG e internacionalización completa están fuera
del alcance actual por decisión explícita del proyecto (ver ADR 0002 y los
prompts de fase). Se listan aquí solo para que quede constancia de que son
una decisión consciente, no una omisión — y como candidatas a revisar si el
objetivo del proyecto cambia (por ejemplo, si se quisiera mostrar además un
servicio Python real como pieza de portfolio, algo que `/engineering` ya
señala como el caso de uso natural para un backend separado).
