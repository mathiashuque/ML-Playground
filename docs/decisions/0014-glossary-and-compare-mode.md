# 0014 — Glosario cruzado y modo comparación

## Estado

Aceptada.

## Contexto

La minifase 3.5 pidió cerrar los dos últimos ítems de la sección "4.
Producto y experiencia" de `docs/plan-de-mejoras.md`: un glosario cruzado
para los términos de `relatedConcepts` y un modo de comparar dos algoritmos
lado a lado sobre el mismo dataset. El prompt marcaba el modo comparación
como el ítem más grande del plan y pedía entregar el glosario completo
primero, con un corte documentado en comparación si no entraba entero.

## Decisión — Glosario

- `src/data/glossary.ts` deriva la lista de términos únicos directamente de
  `demo.relatedConcepts` en `src/data/demos.ts` (21 términos hoy) en vez de
  mantenerla a mano por separado — evita que ambas listas diverjan.
  `glossarySlug(term)` genera el ancla (minúsculas, sin acentos, guiones)
  para no mantener slugs manuales junto a cada término.
- `/glosario` (`src/app/glosario/page.tsx`) lista una entrada por término con
  su definición y enlaces de vuelta a cada demo que lo usa
  (`demosForTerm`).
- `src/components/demos/related-concepts-list.tsx` reemplaza el bloque
  `<ul>`/`<li>` que estaba duplicado idéntico en las seis páginas de demo:
  ahora cada tag de "Conceptos relacionados" enlaza a
  `/glosario#<slug>`.
- `src/data/glossary.test.ts` prueba, en ambas direcciones, que todo término
  usado tenga entrada en el glosario y que todo término del glosario esté
  realmente en uso — el mismo tipo de consistencia que ya cubre
  `registry.test.tsx` entre catálogo y páginas de demo.

## Decisión — Modo comparación

- Alcance: un único par fijo, KNN vs. árbol de decisión, en
  `/comparar`. Ambos son clasificadores supervisados sobre la misma forma de
  dataset sintético 2D (`blobs` | `circles`); K-Means es no supervisado y no
  comparte hiperparámetros con ninguno de los dos, así que añadirlo habría
  significado un layout y una lectura de resultados distintos, no una
  extensión del mismo patrón — queda fuera de esta minifase, no descartado.
- `src/lib/params/compare-params.ts`: un solo grupo de parámetros de dataset
  compartido (`seed`, `preset`, `pointsPerGroup`, `spread`, más el punto de
  consulta) y los hiperparámetros de cada algoritmo bajo claves propias con
  prefijo (`knnK`/`knnMetric`/`knnScaled`, `treeMaxDepth`/
  `treeMinSamplesSplit`) para que la URL de `/comparar` no colisione con la
  de ninguna demo individual. Mismos rangos que `knn-params.ts` y
  `decision-tree-params.ts` (no hay tercer conjunto de límites que mantener
  sincronizado a mano: `MAX_DEPTH_MAX` sigue derivando de `MAX_TREE_DEPTH`).
- `src/lib/ml/compare-dataset.ts`: genera el dataset una sola vez con los
  mismos generadores y la misma cuantización que
  `buildKnnDataset`/`buildDecisionTreeDataset`, verificado con un test que
  compara ambas salidas byte a byte contra la de este módulo para el mismo
  `seed`/`preset`/`pointsPerGroup`/`spread` — así la comparación es
  necesariamente sobre los mismos puntos, no un artefacto de datasets
  generados por separado.
- `src/components/demos/compare/compare-playground.tsx` reutiliza
  `KnnChart` y `DecisionTreeChart` sin modificarlos (ninguno de los dos
  necesitó cambios retrocompatibles) en un grid de dos columnas, más
  `MetricsPanel` para mostrar si ambas predicciones coinciden sobre el mismo
  punto de consulta.
- Se llega a `/comparar` desde un enlace nuevo en el header, desde el
  catálogo y desde la introducción de las demos de KNN y árbol de decisión.

## Consecuencias

- El glosario se mantiene sincronizado con el catálogo por construcción: un
  término nuevo en `relatedConcepts` sin definición hace fallar
  `glossary.test.ts` en vez de quedar como un tag que no enlaza a nada.
- `/comparar` reproduce por URL el dataset compartido y los hiperparámetros
  de ambos algoritmos, sin romper ADR 0001 en ninguna de las dos demos
  individuales — es una ruta nueva, no un modo dentro de `/demos/knn` o
  `/demos/arbol-decision`.
- K-Means (y cualquier par futuro fuera de clasificación supervisada sobre
  blobs/circles) no tiene modo comparación todavía; extenderlo exigiría
  decidir qué significa "coinciden" para un algoritmo no supervisado, no
  solo repetir este patrón.
