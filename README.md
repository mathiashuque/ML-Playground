# ML Playground

Un laboratorio visual e interactivo para explorar, visualizar y entender
Machine Learning, desde los fundamentos hasta producción.

Es un showcase de portfolio y un ejercicio de ingeniería de software aplicado a
un producto concreto: arquitectura, accesibilidad, testing y CI. La visión
completa está en [`PROJECT_IDEAS.md`](./PROJECT_IDEAS.md).

## Estado actual (Fase 2 — base compartida, regresión lineal, KNN y árbol de decisión)

El repositorio cuenta con una base reutilizable de ML y tres experiencias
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
- dataset sintético y estado reproducible mediante URL en las tres demos;
- primitivas puras para PRNG, datasets, partición, distancias, escalado,
  formatos y visualización;
- componentes SVG compartidos con resumen textual, forma, color y leyenda;
- página **Engineering**, ADRs, tests y CI.

K-Means, TF-IDF y fundamentos continúan **planificados**. Sus páginas de
detalle indican honestamente que todavía no hay una experiencia disponible.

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
  datasets degenerados, límites de profundidad, regiones por hoja), métricas,
  dominios y schemas de URL, incluidos casos vacíos, constantes, no finitos y
  límites.
- Los tests bajo `src/components/` verifican catálogo, registry, edición de
  puntos y del punto de consulta de KNN, interacción con hiperparámetros y
  comparación del árbol de decisión, estados de entrenamiento, timers,
  movimiento reducido y copia del enlace.
- Vitest cubre unit e interaction testing sin descargar navegadores.
  Playwright queda para una fase posterior con flujos E2E multi-navegador.
- CI ejecuta auditoría, lint, typecheck, tests y build.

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
- `repositoryUrl` en `src/lib/site-config.ts` sigue siendo un placeholder que
  debe actualizarse antes de publicar.
- Los filtros del catálogo no se sincronizan con la URL.
