# 0004 — Alcance de serialización del dataset de regresión

## Estado

Aceptada.

## Contexto

La regresión combina un dataset sintético generado desde parámetros y puntos
que la persona puede añadir, editar o eliminar. Serializar cada edición
permitiría compartir un estado exacto, pero haría la query extensa, exigiría
versionar un formato de puntos y ampliaría la superficie de validación.

## Decisión

- La versión 1 de la URL guarda `seed`, `pointCount`, `noise`, `outliers` y
  `learningRate`.
- Los puntos generados se cuantizan a dos decimales, la misma precisión que
  muestra y acepta la tabla, antes de alimentar al modelo.
- Las ediciones manuales son estado de sesión y no se codifican en la URL.
- La aclaración aparece junto al botón para copiar el enlace.
- Los parámetros ajenos al schema se preservan al actualizar la URL.

## Consecuencias

- Abrir un enlace reproduce exactamente la configuración y el dataset generado,
  pero no una edición manual posterior.
- La query permanece breve, legible y validable mediante
  `src/lib/params/regression-params.ts`.
- Si compartir datasets editados se vuelve un requisito, se necesitará una
  nueva versión del schema y una decisión sobre tamaño máximo, precisión,
  migraciones y compatibilidad.
