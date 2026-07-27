# 0001 — Estado reproducible mediante parámetros de URL

## Estado

Aceptada.

## Contexto

`PROJECT_IDEAS.md` establece que las demos con aleatoriedad o hiperparámetros
deben permitir compartir su configuración mediante la URL. La demo real de
regresión genera datos sintéticos y ejecuta descenso de gradiente en el
navegador, por lo que debe restaurar tanto el dataset como el hiperparámetro de
entrenamiento.

## Decisión

- `src/lib/params/regression-params.ts` define el schema versionado, parsing
  estricto, límites, defaults y serialización de `seed`, `pointCount`, `noise`,
  `outliers` y `learningRate`.
- La página dinámica espera los `searchParams` asíncronos de Next.js y entrega
  un `URLSearchParams` al componente registrado. Regresión parsea esos valores
  en el servidor y construye allí el dataset inicial para evitar diferencias de
  hidratación.
- Cada cambio actualiza el estado local y reescribe la URL con
  `window.history.replaceState`, leyendo la query actual dentro del manejador.
  Así no se dispara una navegación por cada movimiento de un slider.
- Los valores ausentes o inválidos caen a defaults seguros; los válidos fuera
  de rango se limitan.
- Las ediciones manuales son session-only. Esta limitación se explica junto al
  enlace y se documenta en `docs/decisions/0004-dataset-serialization.md`.

## Consecuencias

- Recargar o abrir el enlace reproduce los mismos parámetros y el mismo dataset
  generado.
- Las claves ajenas al schema se preservan al modificar parámetros.
- Los filtros del catálogo continúan como estado local porque no describen un
  experimento reproducible.
- Cada demo futura tendrá su propio schema en `src/lib/params/`, reutilizando el
  patrón y no un módulo universal de parámetros.
