# ML Playground

Un laboratorio visual e interactivo para explorar, visualizar y entender
Machine Learning, desde los fundamentos hasta producción.

Es un showcase de portfolio y un ejercicio de ingeniería de software aplicado a
un producto concreto: arquitectura, accesibilidad, testing y CI. La visión
completa está en [`PROJECT_IDEAS.md`](./PROJECT_IDEAS.md).

## Estado actual (Fase 2 — base compartida, regresión lineal, KNN, árbol de decisión, K-Means, TF-IDF y fundamentos)

El repositorio cuenta con una base reutilizable de ML y seis experiencias
completas:

- portada, navegación, footer y catálogo tipado con filtros;
- registry de páginas reales por demo, separado del catálogo;
- **regresión lineal** con OLS, descenso de gradiente paso a paso, MSE, R²,
  scatter plot, curva de pérdida y tabla editable;
- **K-Nearest Neighbors** con datasets de blobs y círculos concéntricos,
  métrica euclídea o Manhattan, escalado activable, frontera de decisión
  acotada, ranking de vecinos y casos educativos reproducibles (k pequeño y
  grande, escalas distintas, empate de votos);
- **Árbol de decisión** con CART propio (impureza Gini, ganancia ponderada,
  desempates deterministas), regiones rectangulares exactas por hoja (no una
  cuadrícula muestreada), diagrama vertical del árbol con el camino de la
  consulta resaltado, comparación lado a lado de un árbol limitado y uno
  profundo, y casos educativos de underfitting, overfitting e inestabilidad;
- **K-Means** con Lloyd's algorithm propio (fases de asignación y
  actualización observables por separado, inicialización aleatoria o
  k-means++, resolución explícita de clusters vacíos, límite de iteraciones),
  `n_init` (varias inicializaciones deterministas, se conserva la de menor
  inercia final) y una visualización del método del codo (inercia final vs.
  `k`) para ayudar a elegir `k`, datasets de blobs, círculos concéntricos y
  blobs con outliers, controles de reproducción (iniciar/pausar, medio paso,
  una iteración, hasta terminar, reiniciar) que respetan
  `prefers-reduced-motion`, gráfico de inercia por asignación y casos
  educativos de buen ajuste, mala correspondencia sobre círculos,
  sensibilidad a outliers, sensibilidad a inicialización y cómo `n_init`
  la mitiga;
- **TF-IDF y similitud del coseno** con un pipeline léxico propio
  (normalización Unicode, tokenización, TF, IDF suavizado, vector TF-IDF,
  similitud del coseno y ranking con desempate determinista), tres ejemplos
  en español cargables — incluido un caso de fallo explícito que muestra dos
  frases sinónimas sin vocabulario compartido obteniendo baja similitud —,
  documentos editables dentro de límites estrictos, vocabulario y pesos por
  término inspeccionables, y una advertencia de privacidad visible porque la
  consulta viaja en la URL compartible;
- **Fundamentos**: partición train/validation/test reproducible sobre un
  dataset sintético compartido con el módulo de overfitting (política de
  redondeo documentada, tabla de muestras por partición), métricas de
  clasificación (accuracy, precision, recall, F1, specificity) sobre una
  matriz de confusión editable con elección de clase positiva y un preset
  desbalanceado que muestra accuracy alta con recall pésimo en la clase
  minoritaria, y un ajuste polinómico (ecuaciones normales propias, grado
  acotado) que contrasta underfitting, buen balance y overfitting comparando
  el error de entrenamiento y de validación de la misma partición;
- dataset sintético y estado reproducible mediante URL en las seis demos;
- primitivas puras para PRNG, datasets, partición, distancias, escalado,
  formatos y visualización;
- componentes SVG compartidos con resumen textual, forma, color y leyenda;
- página **Engineering**, ADRs, tests y CI.

## Stack

- [Next.js 16](https://nextjs.org/docs) (App Router). Esta versión tiene
  cambios respecto a versiones anteriores; consulta `AGENTS.md` y la
  documentación instalada antes de modificar routing o APIs de página.
- React 19 + TypeScript en modo estricto.
- Tailwind CSS 4.
- Algoritmos educativos propios en TypeScript para datasets pequeños.
- SVG declarativo y responsive para las visualizaciones.
- Vitest + React Testing Library.
- ESLint (`eslint-config-next`).

## Requisitos e instalación

- Node.js 24 (la versión del workflow de CI).
- npm.

```bash
npm install
```

## Comandos

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Levanta el servidor de desarrollo. |
| `npm run build` | Genera el build de producción. |
| `npm start` | Sirve el build de producción. |
| `npm run lint` | Ejecuta ESLint. |
| `npm run typecheck` | Ejecuta `tsc --noEmit`. |
| `npm test` | Ejecuta Vitest una vez. |
| `npm run test:watch` | Ejecuta Vitest en modo watch. |
| `npm run test:e2e` | Ejecuta la suite E2E de Playwright contra una build de producción. |
| `npm run audit:high` | Audita dependencias con severidad alta o superior. |

## Estructura principal

```text
src/
  app/
    demos/
      page.tsx             # catálogo
      [slug]/page.tsx      # routing y despacho por registry
    engineering/page.tsx
  components/
    demos/
      registry.tsx         # páginas reales disponibles por slug
      regression/          # experiencia completa de regresión
      knn/                 # experiencia completa de KNN
      decision-tree/       # experiencia completa de árbol de decisión
      k-means/             # experiencia completa de K-Means
      tfidf/               # experiencia completa de TF-IDF
      fundamentals/        # experiencia completa de fundamentos
      demo-shell.tsx
    layout/
    ui/
    viz/                   # marco SVG, leyendas y marcadores
  data/
    demos.ts               # fuente tipada del catálogo y sus estados
    taxonomy.ts
  lib/
    ml/                    # matemática, datasets y utilidades puras
    params/                # schemas de URL específicos por demo
    viz/                   # dominios, escalas y ticks puros
    strict-number.ts       # parsing numérico estricto
  types/
docs/
  decisions/               # ADRs
```

## Estrategia de tests

- Los tests unitarios bajo `src/lib/` cubren PRNG, datasets, partición,
  distancias, escalado, OLS, gradientes, clasificación KNN (empates,
  frontera de decisión, clasificador preparado), el árbol de decisión (Gini,
  ganancia, desempates deterministas, construcción, predicción y camino,
  datasets degenerados, límites de profundidad, regiones por hoja), K-Means
  (asignaciones y centroides conocidos, inercia, resolución de clusters
  vacíos con desempate determinista, iteración completa, convergencia,
  límite de iteraciones, inicialización aleatoria y k-means++
  reproducibles), TF-IDF (normalización con acentos, tokenización,
  conteos, TF, IDF suavizado sobre un corpus conocido con valores calculados
  a mano, vectores esperados, similitud del coseno idéntica/ortogonal/cero,
  ranking con desempate determinista, corpus y vocabulario vacíos, y el caso
  de fallo léxico frente a semántico), métricas de clasificación (accuracy,
  precision, recall, F1, specificity, matriz de confusión conocida, clase
  positiva invertida, denominadores cero devueltos como estado explícito en
  vez de `NaN`, el preset desbalanceado), el ajuste polinómico (recuperación
  exacta de una recta y una cuadrática sin ruido, error explícito con menos
  puntos que grado + 1 o con `x` degenerado, diagnóstico de under/overfitting
  con umbrales documentados) y el dataset y la partición compartidos de
  fundamentos, métricas, dominios y schemas de URL, incluidos casos vacíos,
  constantes, no finitos y límites.
- Los tests bajo `src/components/` verifican catálogo, registry, edición de
  puntos y del punto de consulta de KNN, interacción con hiperparámetros y
  comparación del árbol de decisión, estados de entrenamiento, timers,
  movimiento reducido y copia del enlace, la máquina de estados de K-Means
  (avanzar medio paso/una iteración/hasta terminar, pausar, reiniciar, error
  recuperable por `k` excesivo, mensaje de cluster vacío resuelto), TF-IDF
  (recálculo del ranking al cambiar la consulta, empates con consulta vacía,
  carga y restablecimiento de ejemplos, edición de documentos session-only,
  límites de cantidad de documentos), y fundamentos (validación de que los
  porcentajes de partición sumen 100%, recálculo de la partición y de la URL,
  cambio de preset de matriz y de clase positiva, edición de celdas con
  estado indefinido explícito, cambio de grado del ajuste, y que cambiar la
  seed regenera el dataset compartido por los módulos 1 y 3), el atajo de
  teclado de reproducción (barra espaciadora inicia/pausa en regresión y
  K-Means, y no lo hace mientras el foco está en un campo numérico) y el
  toggle de tema (claro/oscuro/sistema, `aria-pressed`, persistencia en
  `localStorage`, ADR 0009), deshacer con Ctrl/Cmd+Z en las tres superficies
  editables (un paso por edición confirmada, no por pulsación de tecla,
  ADR 0011), exportar CSV en KNN/TF-IDF/fundamentos (ADR 0012), el preset
  real de Iris en KNN (ADR 0013), la consistencia entre `relatedConcepts` y
  el glosario, y el modo comparación KNN/árbol de decisión — dataset
  compartido bit-idéntico al de cada demo individual, hiperparámetros de
  cada algoritmo bajo su propia clave de URL sin colisionar entre sí
  (ADR 0014).
- Vitest cubre unit e interaction testing sin descargar navegadores.
  `npm run test:coverage` genera un reporte de cobertura (`@vitest/coverage-v8`,
  texto en consola + HTML en `coverage/`); no hay un umbral mínimo forzado,
  pero `src/lib/` está por encima del 96% de sentencias y ramas — los huecos
  restantes son en su mayoría código defensivo inalcanzable desde la API
  pública (ver `docs/plan-de-mejoras.md`, sección 1, para el detalle).
- `src/lib/ml/performance.test.ts` fija umbrales de rendimiento laxos
  (~5-10x los números medidos, documentados en `/engineering`) para KNN,
  árbol de decisión, K-Means, descenso de gradiente y TF-IDF en su
  configuración máxima alcanzable desde la UI; corre en cada PR vía
  `npm test`. `src/lib/ml/performance.bench.ts` (`npx vitest bench`, no es
  parte de CI) trackea los números reales con más detalle para revisión
  manual — Vitest's `bench()` no tiene un umbral de fallo propio, así que no
  puede ser el gate.
- Playwright (`tests/e2e/`) cubre cuatro flujos E2E deterministas contra una
  build de producción: catálogo → demo disponible → acción principal; cambiar
  un control → abrir la URL resultante → recuperar el estado; iniciar y
  pausar una simulación (K-Means); navegación por el menú móvil. Suma
  regresión visual (`visual-regression.spec.ts`: una captura por demo más
  K-Means a mitad de ejecución, el estado que expuso el bug real de la
  minifase 2.8 — un `<polyline>` de un solo punto es SVG válido y no lo
  detecta ningún test de forma) y una comprobación de ausencia de overflow
  horizontal en catálogo y dos demos a 768px (`tablet-breakpoint.spec.ts`).
  Corre en Chromium, Firefox y WebKit en CI; localmente solo Chromium
  funciona sin `sudo`, limitación documentada en ADR 0007 y ADR 0008.
- `scripts/bundle-budget.mjs` compara el JS de primera carga por ruta
  (`.next/diagnostics/route-bundle-stats.json`, el reemplazo de la tabla
  "First Load JS" que `next build` ya no imprime por stdout con Turbopack)
  contra `bundle-budget-baseline.json`; falla si alguna ruta crece más de un
  15% respecto al baseline. `npm run budget:bundle:update` regenera el
  baseline cuando el crecimiento es intencional. Corre en el job `build` de
  CI, después de `next build`.
- CI ejecuta auditoría, lint, typecheck, tests, build (+ presupuesto de
  bundle) y la suite E2E en los tres navegadores.

## Cómo añadir una demo

1. Añade la entrada a `src/data/demos.ts` con todos los campos tipados y déjala
   como `"planificada"` o `"proximamente"` mientras no exista la experiencia.
2. Implementa la matemática pura en `src/lib/ml/`, el schema reproducible en
   `src/lib/params/` y la experiencia en `src/components/demos/<slug>/`.
3. Construye sus secciones con `DemoShell` y reutiliza los componentes de
   `src/components/ui/` y `src/components/viz/`.
4. Registra el Server Component en `src/components/demos/registry.tsx`.
5. Solo después cambia el catálogo a `status: "disponible"`. Los tests exigen
   que status y registry coincidan.

## Decisiones y límites conocidos

- Las implementaciones de ML son educativas, no sustituyen bibliotecas
  científicas de producción (ADR 0002).
- SVG es la elección para el volumen pequeño actual; miles de marcas exigirían
  reevaluar Canvas, agregación o muestreo (ADR 0003).
- Las ediciones manuales de regresión son session-only; el enlace reproduce el
  dataset generado (ADR 0004). KNN no tiene ese problema: todo su estado,
  incluido el punto de consulta, es reproducible por URL.
- KNN clasifica por fuerza bruta (sin KD-tree ni índices aproximados) y pinta
  su frontera de decisión sobre una cuadrícula acotada (`MAX_BOUNDARY_RESOLUTION`
  en `src/lib/ml/knn.ts`), ajustando el escalador una sola vez por
  configuración en vez de por celda.
- El árbol de decisión (`src/lib/ml/decision-tree.ts`) es CART sin poda,
  restringido a splits binarios sobre `x`/`y` con impureza Gini; su
  profundidad está acotada por `MAX_TREE_DEPTH` para que el diagrama vertical
  siga siendo legible. Sus regiones de clasificación son rectángulos exactos
  calculados recorriendo el árbol, no una cuadrícula muestreada como la
  frontera de KNN.
- K-Means (`src/lib/ml/k-means.ts`) implementa Lloyd's algorithm clásico, sin
  mini-batch ni índice de silueta. La inicialización aleatoria (Forgy) es la
  opción por defecto a propósito — sensible a una mala inicialización, que es
  justo el caso educativo que la demo quiere mostrar — con k-means++
  disponible como alternativa más robusta. Un cluster que se queda sin puntos
  se reubica de forma explícita y determinista en el punto peor representado
  por su propio centroide, en vez de dividir por cero. `k` está acotado por
  `CATEGORY_STYLE_COUNT` en `src/lib/ml/palette.ts` (las combinaciones de
  color y forma de la paleta), no por el tamaño del dataset generado; si `k`
  supera la cantidad de puntos, la demo entra en un estado de error
  recuperable en vez de ejecutar un clustering degenerado en silencio.
  `n_init` (`runKMeansMultiStart`) corre varias inicializaciones — seeds
  derivadas determinísticamente de la seed base vía `deriveInitSeeds`, nunca
  `Math.random` — y conserva la de menor inercia final, acotado a
  `MAX_N_INIT = 10` (medido: ≈9ms en el peor caso alcanzable desde la UI, ver
  `performance.test.ts`). El método del codo (`computeElbowCurve`) barre
  `k` de `K_MIN` a `K_MAX` sobre el mismo dataset/seed/`n_init` y grafica la
  inercia final de cada uno (≈28ms en el peor caso medido); no implementa el
  índice de silueta como alternativa.
- TF-IDF (`src/lib/ml/tfidf.ts`) es un pipeline puramente léxico: sin
  stemming, lematización ni eliminación de stopwords, e IDF usa la variante
  suavizada de scikit-learn (`ln((1+N)/(1+df))+1`) para que nunca llegue a 0
  ni a infinito. Los documentos editados son session-only — el enlace
  reproduce el ejemplo elegido y la consulta, pero no ediciones manuales
  posteriores (ADR 0005, extendiendo el mismo razonamiento de ADR 0004). La
  cantidad de documentos y su longitud están acotadas por `MIN_DOCUMENTS`,
  `MAX_DOCUMENTS` y `MAX_DOCUMENT_LENGTH` en el mismo módulo.
- Fundamentos (`src/lib/ml/classification-metrics.ts`,
  `src/lib/ml/polynomial-fit.ts`, `src/lib/ml/fundamentals-dataset.ts`)
  comparte un único dataset sintético entre el módulo de partición y el de
  under/overfitting, así que cambiar la semilla o los porcentajes de split
  afecta a ambos a la vez. El ajuste polinómico usa las ecuaciones normales
  (educativo, no numéricamente robusto — ADR 0002) resueltas por eliminación
  gaussiana con pivoteo parcial, acotado a `MAX_POLYNOMIAL_DEGREE`; un
  sistema casi singular (por ejemplo, `x` repetido) se reporta como "no se
  pudo calcular" en vez de devolver coeficientes inestables. El diagnóstico
  de underfitting/balance/overfitting usa umbrales de R² documentados como
  heurística pedagógica, no como test estadístico. Las métricas de
  clasificación devuelven un estado `defined: false` explícito ante
  denominadores cero, nunca `NaN`; la matriz de confusión editada a mano es
  session-only (ADR 0006).
- Los filtros del catálogo no se sincronizan con la URL.
- Playwright corre solo con el proyecto `chromium` (ADR 0007); Firefox/WebKit
  no están cubiertos.
