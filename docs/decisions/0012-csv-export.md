# 0012 — Exportar resultados como CSV

## Estado

Aceptada.

## Contexto

La minifase 3.4 pidió una acción "Exportar" en la tabla de vecinos de KNN,
el ranking de TF-IDF y las métricas de fundamentos, generada en el cliente
(sin backend) y reutilizando un mismo componente entre las tres en vez de
tres implementaciones distintas.

## Decisión

- Formato único: CSV en las tres, no "CSV o JSON según el dato" — las tres
  superficies son tablas o pares clave-valor, CSV los representa igual de
  bien y un solo formato mantiene el componente compartido simple.
- `src/lib/export/csv.ts`: `toCsv(headers, rows)` (escapa comas, comillas y
  saltos de línea por celda) y `downloadTextFile(filename, content,
  mimeType)` (crea un `Blob`, un `<a download>` temporal vía
  `URL.createObjectURL`, dispara el click y revoca el object URL). Sin
  dependencias externas.
- `src/components/ui/export-csv-button.tsx`: botón compartido por las tres
  demos, parametrizado por `filename`/`headers`/`rows`; deshabilitado si
  `rows` está vacío.
- Nombre de archivo reconocible por demo: incluye la seed (KNN), el ejemplo
  activo (TF-IDF) o el preset (fundamentos), más la fecha —
  `knn-vecinos-seed-42-2026-08-06.csv`, por ejemplo.
- Fundamentos exporta también los cuatro conteos crudos de la matriz
  (verdaderos/falsos positivos/negativos), no solo las métricas derivadas
  (accuracy/precision/recall/F1/specificity) — sin ellos, el CSV no se
  podría auditar contra la matriz que lo generó.

## Consecuencias

- Un archivo exportado es válido y parseable por construcción: el mismo
  `toCsv` que genera el archivo se usa (indirectamente, vía `ExportCsvButton`)
  en los tres sitios, así que un bug de escapado se corrige una sola vez.
- No hay compresión ni límite de tamaño — no hace falta, las tres tablas son
  pequeñas (como mucho decenas de filas).
- Si un futuro dato exportable no fuera tabular (por ejemplo, un blob de
  configuración anidada), no reutilizaría este componente sin extenderlo —
  hoy asume filas planas de columnas string/number.
