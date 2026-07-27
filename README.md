# ML Playground

Un laboratorio visual e interactivo para explorar, visualizar y entender
Machine Learning, desde los fundamentos hasta producción.

Este repositorio implementa un showcase de portfolio: no es solo una
colección de demos de ML, sino también un ejercicio de ingeniería de
software (arquitectura, accesibilidad, testing y CI) aplicado a un producto
concreto. La visión completa del proyecto está en [`PROJECT_IDEAS.md`](./PROJECT_IDEAS.md).

## Estado actual (Fase 1 — base del producto)

Esta fase construye la base reutilizable del producto, **sin** algoritmos
de Machine Learning reales todavía:

- identidad visual, portada, navegación y footer;
- catálogo de demos generado desde una única fuente de datos tipada, con
  filtros por categoría y nivel;
- una estructura reusable de página de demo, con una única demo
  (**regresión lineal**) implementada como página estructural de muestra;
- estado reproducible mediante URL (`seed` y `learningRate`) en esa demo;
- componentes base de controles y métricas;
- página **Engineering** con la arquitectura y decisiones reales;
- una base de testing (Vitest + Testing Library) y CI en GitHub Actions.

El resto de demos del MVP (KNN, árbol de decisión, K-Means, TF-IDF,
fundamentos) aparecen en el catálogo como **planificadas**, con una página
de detalle honesta que indica que el algoritmo todavía no existe.

## Stack

- [Next.js 16](https://nextjs.org/docs) (App Router) — **nota:** esta
  versión tiene cambios respecto a versiones anteriores; ver `AGENTS.md`
  antes de modificar código relacionado con routing, metadata o fuentes.
- React 19 + TypeScript (modo estricto).
- Tailwind CSS 4.
- Vitest + React Testing Library para tests unitarios y de interacción.
- ESLint (`eslint-config-next`).

## Requisitos

- Node.js 24 (la misma versión que usa el workflow de CI).
- npm.

## Instalación

```bash
npm install
```

## Comandos disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Levanta el servidor de desarrollo. |
| `npm run build` | Genera el build de producción. |
| `npm start` | Sirve el build de producción. |
| `npm run lint` | Ejecuta ESLint. |
| `npm run typecheck` | Ejecuta `tsc --noEmit`. |
| `npm test` | Ejecuta la suite de Vitest una vez (modo CI). |
| `npm run test:watch` | Ejecuta Vitest en modo watch. |
| `npm run audit:high` | Audita dependencias con severidad alta o superior. |

## Estructura principal

```text
src/
  app/
    demos/
      page.tsx           # catálogo
      [slug]/page.tsx     # página reusable de detalle de demo
    engineering/page.tsx
    layout.tsx
    not-found.tsx
    page.tsx              # portada
  components/
    demos/                # piezas específicas de las demos (shell, controles, catálogo)
    layout/                # header, footer, skip link
    ui/                    # componentes base reutilizables (badge, card, slider, etc.)
  data/
    demos.ts               # única fuente de datos tipada del catálogo
    taxonomy.ts             # etiquetas y orden de categorías/niveles
  lib/
    demo-filters.ts         # lógica pura de filtrado (con tests)
    playground-params.ts    # parsing/serialización de parámetros de URL (con tests)
    site-config.ts
  types/
    demo.ts
docs/
  decisions/                # ADRs
```

## Estrategia de tests

- **Unitarios**: `src/lib/*.test.ts` cubren la lógica pura de filtrado del
  catálogo y de parsing/serialización de los parámetros de URL
  (`seed`, `learningRate`), incluyendo valores ausentes, inválidos y fuera
  de rango.
- **Interacción**: `src/components/demos/*.test.tsx` usan React Testing
  Library y `@testing-library/user-event` para verificar el flujo crítico
  del catálogo (filtrar, ver estado vacío, restablecer) y la sincronización
  de los controles de la demo de muestra con la URL.
- Se eligió **Vitest** en lugar de Playwright para esta fase: cubre unit e
  interaction testing con una sola herramienta ligera, sin necesidad de
  descargar navegadores en CI. Playwright (E2E multi-navegador) queda como
  candidato natural para fases posteriores, cuando existan flujos de
  usuario más largos que lo justifiquen. El detalle está en
  [`docs/decisions/0001-reproducible-url-state.md`](./docs/decisions/0001-reproducible-url-state.md)
  y en la página `/engineering`.
- CI (`.github/workflows/ci.yml`) ejecuta auditoría de dependencias, lint,
  typecheck, tests y build de producción en cada pull request y push.

## Cómo añadir una nueva demo

1. Añade una entrada al array `demos` en `src/data/demos.ts` con `slug`,
   `name`, `shortDescription`, `category`, `difficulty`, `learningType`,
   `status`, `relatedConcepts` y `featured`. Esto la hace aparecer
   automáticamente en el catálogo y genera su ruta de detalle.
2. Si el algoritmo todavía no está implementado, deja `status` en
   `"planificada"` o `"proximamente"`: la página de detalle mostrará
   automáticamente los placeholders honestos definidos en
   `src/app/demos/[slug]/page.tsx`.
3. Cuando implementes el algoritmo, cambia `status` a `"disponible"` y
   construye el contenido real de cada sección usando `DemoShell`
   (`src/components/demos/demo-shell.tsx`) y los componentes base de
   `src/components/ui/` (sliders, campos numéricos, panel de métricas,
   bloques explicativos, tooltips).
4. Si la demo necesita estado reproducible propio, sigue el patrón de
   `src/lib/playground-params.ts` y `RegressionPlaygroundControls`: parsing
   puro con tests, valores iniciales leídos en el servidor desde
   `searchParams`, y escritura con `history.replaceState` en el cliente.

## Decisiones pendientes conocidas

- La URL real del repositorio en `src/lib/site-config.ts`
  (`repositoryUrl`) es un placeholder documentado; debe actualizarse antes
  de publicar el proyecto.
- Los filtros del catálogo no se sincronizan con la URL en esta fase (ver
  ADR 0001).
- No se ha decidido todavía si la Fase 2 mantendrá TF-IDF y K-Means
  completamente en cliente o si alguna demo requerirá un endpoint propio de
  Next.js para composición de datos.
