# 0006 — Alcance de serialización de la demo de fundamentos

## Estado

Aceptada.

## Contexto

La demo de fundamentos (`fundamentos`) combina tres módulos: partición de
datos, métricas de clasificación sobre una matriz de confusión editable, y un
ajuste polinómico para ilustrar underfitting/overfitting. Los módulos 1 y 3
comparten un único dataset sintético (`buildFundamentalsDataset`) y su
partición; el módulo 2 es independiente y trabaja sobre una matriz de
confusión que la persona puede editar celda a celda.

## Decisión

- La versión 1 de la URL guarda `seed`, `trainPercent`, `validationPercent`,
  `testPercent`, `confusionPreset`, `positiveInverted` y `degree`.
- Los tres porcentajes de partición deben sumar exactamente 100; si no lo
  hacen (por ejemplo, un enlace editado a mano), los tres caen a sus valores
  por defecto (70/15/15) en vez de normalizarse silenciosamente — a
  diferencia de `splitDataset`, que sí normaliza ratios que no suman 1 para
  poder reutilizarse en otros contextos, esta demo existe específicamente
  para enseñar la regla "la partición debe sumar 100%", así que la interfaz
  la hace cumplir de forma visible.
- La matriz de confusión editada a mano es estado de sesión y no se
  serializa, siguiendo el mismo razonamiento que las ediciones manuales de
  puntos en regresión (ADR 0004) y de documentos en TF-IDF (ADR 0005): solo
  el *preset* elegido (`confusionPreset`) y si la clase positiva está
  invertida (`positiveInverted`) viajan en la URL. Abrir un enlace compartido
  siempre recarga el preset, nunca una edición de celda anterior.
- El grado del ajuste polinómico (`degree`) sí se serializa porque, a
  diferencia de una edición de matriz o de un punto individual, es un
  parámetro de configuración discreto y acotado (`DEGREE_MIN`..`DEGREE_MAX`),
  igual que `pointCount` o `k` en otras demos.

## Consecuencias

- Abrir un enlace reproduce exactamente la semilla, la partición, el preset
  de matriz (con su orientación de clase positiva) y el grado del ajuste,
  pero no una edición manual posterior de la matriz.
- Un intento de compartir una URL con porcentajes inválidos (que no suman
  100) se degrada de forma predecible a los valores por defecto en vez de
  fallar o de normalizar en silencio hacia una partición distinta a la que
  el número en la URL sugiere.
- Si compartir matrices editadas a mano se vuelve un requisito, se necesitará
  una nueva versión del schema y una decisión sobre cómo codificar cuatro
  enteros no negativos sin ambigüedad frente a los presets existentes.
