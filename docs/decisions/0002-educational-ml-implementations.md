# 0002 — Implementaciones educativas propias de Machine Learning

## Estado

Aceptada.

## Contexto

Las demos del MVP trabajan con datasets sintéticos pequeños y deben permitir
observar cada paso del algoritmo. Una librería científica aportaría más
algoritmos y optimizaciones, pero también ocultaría precisamente la matemática
que el producto quiere explicar y aumentaría el peso enviado al navegador.

Estas implementaciones no pretenden sustituir a bibliotecas validadas para
investigación, entrenamiento intensivo o producción.

## Decisión

- Los algoritmos educativos se implementan como funciones puras de TypeScript
  en `src/lib/ml/`.
- Cada contrato cubre determinismo, entradas degeneradas, valores no finitos,
  mutabilidad y límites de trabajo síncrono.
- Los datasets reproducibles usan un PRNG con seed; no usan `Math.random`.
- Los schemas de `src/lib/params/` limitan la configuración expuesta por cada
  demo. Las primitivas compartidas también validan sus límites para seguir
  siendo seguras fuera de una UI concreta.
- No se crea una jerarquía de clases común: regresión, clasificación y
  clustering tienen estados y resultados distintos.

## Consecuencias

- El código matemático puede leerse, probarse y ejecutarse sin React.
- Las visualizaciones pueden mostrar estados intermedios y casos de fallo sin
  depender de una API externa.
- Debemos documentar las simplificaciones y mantener una suite de casos
  numéricos conocida.
- Para datos grandes, álgebra lineal avanzada, entrenamiento acelerado o
  garantías de producción se deberá adoptar una biblioteca especializada o un
  servicio separado, en vez de ampliar indefinidamente estas implementaciones.
