# 0013 — Dataset real (Iris) como preset opcional en KNN

## Estado

Aceptada.

## Contexto

La minifase 3.4 pidió ofrecer al menos un dataset real y conocido como
alternativa a los sintéticos, sin romper la reproducibilidad por URL (ADR
0001). El plan sugería Iris para clasificación, útil en principio para KNN,
árbol de decisión y K-Means.

Por presupuesto de la minifase, se implementó solo en KNN (el criterio de
aceptación pide "al menos una demo"); decisión tree y k-means quedan fuera
de esta minifase, no descartados — extenderlo ahí sería replicar el mismo
patrón (`DatasetPreset` con un literal más, un branch en `build*Dataset`).

## Decisión

- `src/lib/ml/iris-dataset.ts`: el dataset de Iris de Fisher (1936, dominio
  público, redistribuido por el UCI Machine Learning Repository y por
  `datasets::iris` de R), reducido a las dos features más separadoras para
  un scatter 2D — largo y ancho de pétalo en cm — con las 150 flores reales
  (50 por especie: 0 = setosa, 1 = versicolor, 2 = virginica), en el orden
  original del dataset. Transcrito de la tabla públicamente conocida, no
  descargado en tiempo de build (sin acceso a red al momento de escribir
  este código) — el comentario del archivo señala la fuente exacta para
  verificar precisión fila por fila si hiciera falta.
- `DatasetPreset` en `src/lib/params/knn-params.ts` gana un tercer literal,
  `"iris"`, junto a `"blobs"` y `"circles"` — mismo patrón ya usado por
  `k-means-params.ts` con tres presets. `parsePreset` pasó de una
  comparación binaria a un allowlist (`DATASET_PRESETS.includes(...)`) para
  admitir el tercer valor sin then/else anidados.
- `buildKnnDataset` retorna `IRIS_PETAL_DATASET` directamente cuando
  `preset === "iris"`, ignorando `seed`, `pointsPerGroup`, `spread` y
  `xScale` — no hay nada que generar. Esos parámetros se siguen
  parseando y quedan en la URL sin efecto mientras Iris está activo (documentado
  en el comentario de cabecera de `knn-params.ts`).
- La UI deshabilita los controles de generación (seed, puntos por grupo,
  dispersión, escala de x, "Nueva seed") con una nota visible cuando Iris
  está activo, en vez de dejarlos habilitados pero silenciosamente inertes.
- `preset=iris` solo en la URL basta para reproducir el training set exacto
  — sigue cumpliendo ADR 0001 sin necesitar ningún parámetro adicional.

## Consecuencias

- KNN puede clasificar sobre datos reales de flores en vez de blobs
  sintéticos, con las mismas herramientas (frontera de decisión, tabla de
  vecinos, exportar CSV — ADR 0012) sin cambios en esas piezas.
- Los valores exactos de las 150 filas dependen de una transcripción manual
  desde una tabla ampliamente publicada, no de una descarga verificada en
  este repositorio — un test (`knn-dataset.test.ts`) comprueba la forma
  agregada esperada (150 puntos, 50 por clase, rangos de pétalo
  documentados) pero no cada valor individual contra la fuente original.
- Árbol de decisión y K-Means no tienen todavía esta opción; añadirla
  seguiría el mismo patrón aquí documentado.
